'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for NMLS SAFE MLO (`nmls-safe-mlo-foundation-pilot`).

const NMLS_SAFE_MLO_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Federal Mortgage-Related Laws',
    summary: 'Master TILA/Regulation Z, RESPA/Regulation X, TRID integrated Loan Estimate and Closing Disclosure timelines and tolerance buckets, ECOA/Reg B, Fair Housing, HMDA/Reg C, FCRA/FACTA, GLBA privacy, BSA/AML SARs, and E-SIGN/MAP Rule compliance.',
    sections: [
      {
        heading: 'TILA / Reg Z: APR, Right of Rescission, HOEPA/HPML & LO Compensation Rule',
        keyTerms: ['TILA Regulation Z 12 CFR 1026', 'APR tolerance 0.125 and 0.250', 'three-day right of rescission', 'HOEPA Section 32 vs HPML', 'LO Compensation dual pay ban'],
        content: 'The Truth in Lending Act (TILA), implemented by the CFPB through Regulation Z (12 CFR Part 1026), ensures consumers receive transparent, comparable credit-cost disclosures on consumer-purpose loans secured by dwellings. The Finance Charge captures credit-related costs (interest, origination fees, discount points, broker fees, and mortgage insurance) while excluding bona fide third-party real estate fees such as appraisals, credit reports, title searches, and county recording. TILA enforces strict APR accuracy tolerances of 0.125% (1/8 point) on regular transactions and 0.250% (1/4 point) on irregular transactions. On non-purchase-money loans secured by a primary residence (such as refinances with a new lender or home equity loans), borrowers hold a three-specific-business-day Right of Rescission expiring at midnight of the third business day (counting Saturdays, excluding Sundays and federal holidays)—extending up to three years if material disclosures or two rescission notices per owner are omitted. Regulation Z also enforces high-cost protections: HOEPA Section 32 applies when first-lien APR exceeds APOR by >6.5% (8.5% subordinate/small) or covered points and fees exceed 5% (requiring mandatory HUD-approved counseling and banning balloon/prepayment penalties), whereas Higher-Priced Mortgage Loans (HPMLs, >1.5% over APOR conforming first lien / >2.5% jumbo / >3.5% subordinate) mandate a minimum 5-year escrow account and a free second interior appraisal on rapid property flips. Finally, the Loan Originator Compensation Rule (12 CFR 1026.36) forbids paying MLOs based on interest rate or loan terms and strictly bans dual compensation from both borrower and lender on the same loan.',
        examples: [
          'A primary-residence refinance closing Tuesday with no holidays allows rescission until midnight Friday (counting Wednesday, Thursday, Friday).',
          'A $200,000 mortgage carrying $11,000 in covered points and fees (5.5%) triggers HOEPA Section 32 high-cost protections and mandatory HUD counseling.',
          'Paying an MLO a fixed 1.25% of loan volume complies with the LO Comp Rule, whereas paying higher basis points for above-par rates is illegal.',
        ],
        nonExamples: [
          'Granting a three-day Right of Rescission on a primary-residence home purchase or an investment rental refinance (both are exempt).',
          'Collecting a 1% origination fee from the borrower while accepting a 0.5% wholesale lender yield bonus on the same closing (prohibited dual compensation).',
        ],
        misconception: 'Candidates frequently confuse HPML thresholds (1.5% first / 3.5% subordinate -> 5-year escrow & appraisal rules) with HOEPA Section 32 thresholds (6.5% first / 8.5% subordinate or 5% points & fees -> HUD counseling & strict bans).',
        dataRows: [
          ['APR Tolerances', 'Regular fixed = 0.125% (1/8%) · Irregular = 0.250% (1/4%)', 'Applying 0.250% tolerance to a standard fixed-rate loan'],
          ['HOEPA vs HPML', 'HOEPA >6.5% APOR or >5% fees (counseling) · HPML >1.5% APOR (5-yr escrow)', 'Swapping HPML 5-year escrow rule with HOEPA counseling triggers'],
          ['Rescission & LO Comp', '3 specific business days (primary refi only; 3 yrs if omitted) · Zero dual pay', 'Applying rescission to home purchases or vacation properties'],
        ],
        retrieval: [
          'Which residential transactions receive the TILA three-business-day Right of Rescission, and which three major transaction types are exempt?',
          'Compare the APR spread triggers and borrower protections for HOEPA Section 32 versus Higher-Priced Mortgage Loans (HPMLs).',
        ],
        transfer: 'Anchor Regulation Z by four pillars: 0.125%/0.250% APR accuracy, 3-day rescission on primary refinances only, HPML (1.5% -> 5-yr escrow) vs. HOEPA (6.5%/5% -> HUD counseling), and fixed-volume-only LO compensation with zero dual pay.',
        check: {
          prompt: 'Which APR accuracy variance ceiling applies to a standard regular fixed-rate residential mortgage under Regulation Z?',
          choices: [
            '0.125% (1/8 point)',
            '0.250% irregular variance cap',
            '0.500% half-point variance cap',
            '0.750% three-quarter point cap',
          ],
          answerIndex: 0,
          rationale: 'Regulation Z limits APR error on regular amortizing mortgages to 0.125% (one-eighth of one percentage point), reserving 0.250% for irregular transactions.',
        },
      },
      {
        heading: 'RESPA / Reg X: Section 8 Kickbacks, AfBA, Servicing Transfers & Escrow 2-Month Cushion',
        keyTerms: ['RESPA Regulation X 12 CFR 1024', 'Section 8 anti-kickback ban', 'Affiliated Business Arrangement >1%', 'Section 10 escrow 2-month cushion', 'Section 6 15-day transfer & 60-day grace'],
        content: 'The Real Estate Settlement Procedures Act (RESPA), implemented by CFPB Regulation X (12 CFR Part 1024), protects consumers in federally related 1-to-4-unit residential mortgages from abusive settlement fees, undisclosed referral conflicts, and excessive escrow hoarding. RESPA Section 8 strictly prohibits giving or accepting any fee, kickback, split of unearned fees, or "thing of value" (including free sports tickets, subsidized desk rent, or marketing subsidies) in exchange for settlement-service referrals—carrying criminal penalties up to $10,000 fine and 1 year imprisonment per violation plus civil treble damages. Co-marketing and office rentals are lawful only when each party pays fair market value unconnected to referral volume. Under Section 8(c)(4), referring a client to an entity in which the referrer or an associate owns MORE than 1% requires an Affiliated Business Arrangement (AfBA) Disclosure delivered at or before referral, disclosing ownership, fee ranges, and confirming use is optional. Section 9 bars sellers from forcing buyers to use a chosen title insurer. Section 10 caps escrow account cushions at 1/6th (2 months) of estimated annual disbursements and requires refunding surpluses of $50 or more within 30 days to current borrowers. Section 6 requires a "Goodbye Letter" at least 15 days before servicing transfer, a "Hello Letter" within 15 days after, a 60-day misdirected-payment safe harbor (no late fees/credit hits), 5-business-day QWR acknowledgment (30-business-day resolution), and a 120-day delinquency buffer before first foreclosure notice.',
        examples: [
          'Annual property taxes of $4,200 plus hazard insurance of $1,800 ($6,000 total) cap the lawful RESPA escrow cushion at $6,000 / 6 = $1,000.',
          'An MLO who holds a 5% silent share in a title agency must deliver a written AfBA Disclosure before referring any purchase client there.',
          'During the 60 days after a servicing transfer, a timely check mailed mistakenly to the prior servicer cannot incur a late fee or negative credit mark.',
        ],
        nonExamples: [
          'Delivering the Home Loan Toolkit booklet on a rate-and-term refinance (required solely for closed-end home purchases within 3 business days).',
          'Accepting free lunch catering weekly from a closing attorney specifically for sending five closings per month (RESPA Section 8 violation).',
        ],
        misconception: 'Examinees often mix up RESPA Section 8 (kickbacks/referral bans), Section 9 (seller cannot force title company), and Section 10 (2-month escrow cushion & $50 surplus refund)—keep the section numbers 6-8-9-10 crystal clear.',
        dataRows: [
          ['Sections 8 & 9', 'Sec 8 = Zero kickbacks ($10k/1yr) · AfBA >1% · Sec 9 = Seller cannot dictate title', 'Assuming 5% ownership avoids AfBA or co-marketing can track volume'],
          ['Section 10 Escrow', 'Max cushion = 1/6th (2 months) annual disbursements · Refund surplus >=$50 in 30d', 'Computing cushion at 1/4th (3 months) or holding $75 surpluses'],
          ['Section 6 Servicing', '15d Goodbye / 15d Hello · 60d payment grace · QWR 5bd ack / 30bd fix · 120d foreclosure', 'Initiating foreclosure at 90 days or allowing 15 days to acknowledge QWR'],
        ],
        retrieval: [
          'What ownership percentage triggers an AfBA Disclosure, and what three facts must that disclosure communicate?',
          'List the exact day counts for Goodbye Letter, Hello Letter, misdirected-payment grace, QWR acknowledgment/resolution, and pre-foreclosure delinquency.',
        ],
        transfer: 'Map RESPA by section: Sec 6 = 15/15/60 servicing & 5/30 QWR & 120d foreclosure, Sec 8 = zero kickbacks ($10k/1yr) & >1% AfBA, Sec 9 = no seller title coercion, Sec 10 = 1/6th cushion & $50 surplus refund.',
        check: {
          prompt: 'Under RESPA Section 10, what maximum escrow cushion may a servicer hold when annual property taxes and hazard insurance total $4,800?',
          choices: [
            '$800 (2 months)',
            '$1,200 (3 months reserve)',
            '$400 (1 month reserve)',
            '$1,600 (4 months reserve)',
          ],
          answerIndex: 0,
          rationale: 'RESPA Section 10 limits the escrow cushion to one-sixth (two months) of total annual disbursements; $4,800 divided by 6 equals exactly $800.',
        },
      },
      {
        heading: 'TRID Integrated Disclosures: 6-Item Application, LE/CD Timelines & 0%/10%/Unlimited Tolerances',
        keyTerms: ['TRID 6-item ALIENS trigger', '3-day LE and 7-day wait', '3-day Closing Disclosure rule', 'three CD re-wait triggers', '0% 10% unlimited tolerance buckets'],
        content: 'The TILA-RESPA Integrated Disclosure (TRID) Know Before You Owe rule integrates the Loan Estimate (LE) and Closing Disclosure (CD) for most closed-end consumer real-property mortgages (including construction-only and vacant land, while excluding HELOCs, reverse mortgages, and chattel-only loans). A complete application consists strictly of six items (ALIENS): property Address, Loan amount, monthly Income, Estimated value, consumer Name, and SSN. Receiving all six triggers mandatory LE delivery within 3 general business days; before LE receipt and consumer intent to proceed, the ONLY permissible upfront fee is a bona fide, reasonable credit report fee. Loan Estimate pricing stays available for 10 general business days, and closing cannot occur earlier than 7 specific business days (counting Saturdays, excluding Sundays/holidays) after initial LE delivery. Consumers must receive the Closing Disclosure at least 3 specific business days before consummation (with a 3-business-day mailbox presumption if mailed). Only THREE post-CD changes restart a fresh 3-business-day wait: (1) APR exceeding tolerance (>0.125% regular / >0.250% irregular), (2) loan product change, or (3) adding a prepayment penalty. TRID enforces three fee-tolerance buckets: 0% Tolerance (lender/broker fees, affiliates, non-shoppable third parties, transfer taxes), 10% Cumulative Tolerance (recording fees plus shoppable providers chosen FROM the lender Written List of Providers), and Unlimited Variance (prepaid interest, escrows, hazard insurance, and borrower-chosen providers OFF the list). Any tolerance overage requires a lender refund cure and corrected CD within 60 calendar days of consummation.',
        examples: [
          'If 10%-bucket fees rise from $2,000 on the LE to $2,350 on the CD with no changed circumstance, the lender owes a $150 cure ($2,350 − $2,200).',
          'Adding a $1,500 seller repair credit at final walkthrough requires an updated CD at closing but does NOT trigger a new 3-business-day wait.',
          'A previously floating rate that locks on Tuesday requires a revised Loan Estimate within 3 general business days (by Friday).',
        ],
        nonExamples: [
          'Collecting a $550 appraisal deposit at application before the consumer has received the Loan Estimate and communicated intent to proceed.',
          'Issuing a revised Loan Estimate 2 business days before closing (revised LEs must be received at least 4 specific business days prior to closing).',
        ],
        misconception: 'Candidates frequently forget that switching a shoppable provider OFF the lender Written List moves that fee from the 10% bucket into the UNLIMITED bucket, and that a seller credit change does NOT reset the 3-day CD waiting clock.',
        dataRows: [
          ['TRID Clocks', 'LE <=3 gen bd · Open 10 bd · Wait >=7 spec bd · Rev LE >=4 bd · CD >=3 spec bd · Cure <=60 cal d', 'Waiting 3 days after a minor seller credit or collecting appraisal fees upfront'],
          ['3 CD Reset Triggers', '1) APR inaccurate beyond tolerance · 2) Product change · 3) Prepayment penalty added', 'Thinking an escrow adjustment or recording change forces a 3-day closing delay'],
          ['Tolerance Buckets', '0% (lender/affil/non-shop/transfer) · 10% (recording + on-list) · Unlimited (prepaids/off-list)', 'Placing county transfer taxes in the 10% bucket (transfer taxes are 0%!)'],
        ],
        retrieval: [
          'Name all six TRID application items (ALIENS) and identify the single fee allowed before intent to proceed.',
          'List the exact three Closing Disclosure changes that mandate restarting a brand-new three-business-day waiting period.',
        ],
        transfer: 'Drill the TRID numbers daily: 6 items -> 3 bd LE -> 7 bd wait -> 4 bd last revised LE -> 3 bd CD -> 60 d cure; and verify whether every fee is 0%, 10% cumulative, or unlimited.',
        check: {
          prompt: 'Which Closing Disclosure change requires issuing a corrected CD and starting a brand-new three-business-day waiting period before signing?',
          choices: [
            'Adding a prepayment penalty',
            'Increasing a seller closing credit by $1,200',
            'Reducing county recording fees by $45',
            'Shifting regular fixed APR by 0.05%',
          ],
          answerIndex: 0,
          rationale: 'Exactly three changes restart the TRID three-business-day CD waiting period: adding a prepayment penalty, changing the loan product, or APR becoming inaccurate beyond tolerance.',
        },
      },
      {
        heading: 'ECOA / Reg B, Fair Housing Act & HMDA / Reg C Data Reporting',
        keyTerms: ['ECOA Regulation B 12 CFR 1002', 'Fair Housing familial disability', '30-day credit action notice', 'ECOA Valuations Rule 3 days', 'HMDA Reg C LAR March 1'],
        content: 'Three interconnected federal fair-lending statutes protect equal access to residential credit. The Equal Credit Opportunity Act (ECOA / Regulation B, 12 CFR Part 1002) bans credit discrimination based on race, color, religion, national origin, sex, marital status, age (if legally competent), public assistance income, or good-faith exercise of Consumer Credit Protection Act rights. ECOA forbids asking about childbearing plans, restricts marital-status terminology strictly to "married," "unmarried," or "separated," requires evaluating stable public assistance income fairly, mandates credit-action notice within 30 calendar days of a completed application (90 days after an unaccepted counteroffer), requires retaining adverse-action files for 25 months, and—under the ECOA Valuations Rule—requires furnishing free copies of all appraisals promptly upon completion and at least 3 business days before closing. The Fair Housing Act (Title VIII, enforced by HUD/DOJ) bans housing and lending discrimination based on race, color, religion, national origin, sex, familial status, and disability (handicap), outlawing redlining, overt discrimination, and unjustified disparate-impact policies while requiring Equal Housing Lender posters and ad logos. The Home Mortgage Disclosure Act (HMDA / Regulation C, 12 CFR Part 1003) requires covered lenders to collect ethnicity, race, and sex data on the URLA—recording visual/surname observations ONLY if an in-person applicant declines—and file their annual Loan/Application Register (LAR) by March 1 (retaining LAR records for 3 years).',
        examples: [
          'An underwriter counts verified Social Security disability and Section 8 housing voucher income likely to continue for 3+ years under ECOA.',
          'When a face-to-face applicant declines HMDA demographic self-reporting, the MLO notes the refusal and records ethnicity, race, and sex by visual observation or surname.',
          'A lender notifies an applicant of adverse action within 30 calendar days, stating specific principal reasons and retaining the file for 25 months.',
        ],
        nonExamples: [
          'Asking an unmarried applicant whether they are "divorced or widowed" instead of using Regulation B "married, unmarried, or separated" terms.',
          'Waiting until a buyer requests their appraisal in writing before sending a copy (ECOA requires automatic prompt delivery at least 3 business days prior to closing).',
        ],
        misconception: 'Test-takers often blend ECOA and Fair Housing protected classes: remember ECOA uniquely adds Age, Marital Status, Public Assistance, and CCPA rights, whereas Fair Housing uniquely adds Familial Status and Disability (Handicap).',
        dataRows: [
          ['ECOA vs Fair Housing', 'ECOA adds Age, Marital, Public Assist · Fair Housing adds Familial Status & Disability', 'Listing familial status under ECOA or marital status under Fair Housing'],
          ['ECOA Deadlines', 'Action notice <=30 cal d · Unaccepted counteroffer <=90 d · Appraisal >=3 bd · Retain 25 mo', 'Using 24 months or 36 months instead of ECOA exact 25-month retention'],
          ['HMDA / Reg C', 'Submit LAR by March 1 · Retain 3 yrs · Visual observation for in-person refusals ONLY', 'Guessing ethnicity/race on telephone or online refusals'],
        ],
        retrieval: [
          'Which protected classes belong exclusively to ECOA versus exclusively to the Fair Housing Act?',
          'Contrast how an MLO handles an HMDA demographic refusal during an in-person interview versus a telephone or online application.',
        ],
        transfer: 'Keep the fair-lending triad distinct: ECOA = 30d action / 25mo retention / 3bd free appraisal / married-unmarried-separated; Fair Housing = HUD + Familial/Disability + no redlining; HMDA = March 1 LAR + 3yr retention.',
        check: {
          prompt: 'Within how many calendar days of receiving a completed mortgage application must a creditor deliver credit-decision notice under Regulation B?',
          choices: [
            '30 calendar days',
            '45 calendar review days',
            '60 calendar reporting days',
            '15 calendar transfer days',
          ],
          answerIndex: 0,
          rationale: 'ECOA Regulation B mandates delivering written notification of approval, counteroffer, or adverse action within 30 calendar days after receiving a complete credit application.',
        },
      },
      {
        heading: 'FCRA / FACTA, GLBA Privacy, BSA/AML SARs & E-SIGN / MAP Rule',
        keyTerms: ['FCRA 7-yr vs 10-yr Ch 7', 'FACTA Disposal and Red Flags', 'GLBA Privacy Opt-Out and Safeguards', 'BSA AML $5000 SAR 30 days 5 yrs', 'E-SIGN consent and MAP Reg N 24 mo'],
        content: 'Beyond primary origination statutes, MLOs must satisfy federal credit-reporting, privacy, anti-money-laundering, electronic-delivery, and advertising laws. The Fair Credit Reporting Act (FCRA) enforces permissible purpose for pulling credit, caps reporting of most derogatory items at 7 years and Chapter 7 bankruptcy at 10 years, and mandates FCRA adverse-action bureau disclosures (with 60-day free report rights). FACTA adds the Credit Score Disclosure ("Notice to the Home Loan Applicant"), the Disposal Rule requiring secure shredding of credit reports, and the FTC Red Flags Rule requiring a written Identity Theft Prevention Program. The Gramm-Leach-Bliley Act (GLBA / Regulation P) distinguishes ongoing "customers" from one-time "consumers," requires Privacy Notices with opt-out rights before sharing nonpublic personal information (NPI) with non-affiliates, and enforces the FTC Safeguards Rule (written security program, MFA, encryption, and 30-day FTC breach reporting for 500+ affected consumers). Under the Bank Secrecy Act (BSA/AML) and USA PATRIOT Act, non-bank Residential Mortgage Lenders and Originators (RMLOs) maintain written AML programs, screen against OFAC SDN lists, file FinCEN Suspicious Activity Reports (SARs) within 30 calendar days for suspicious transactions >=$5,000, retain SARs for 5 years, and NEVER tip off the suspect. The E-SIGN Act requires affirmative consumer electronic consent and proven access before emailing TRID disclosures. Finally, the MAP Rule (Regulation N) bans 19 categories of deceptive mortgage ads (such as bogus government affiliation or "skip payments") and requires 24-month ad retention, while TSR Do Not Call rules allow 18-month transaction / 3-month inquiry exceptions overridden instantly by any internal opt-out.',
        examples: [
          'An RMLO compliance officer files a FinCEN SAR within 30 days on a suspected $12,000 straw-buyer deposit, retains it 5 years, and forbids the MLO from mentioning it to the applicant.',
          'Before emailing a Loan Estimate electronically, the borrower completes an E-SIGN affirmative consent flow proving PDF access.',
          'A lender deletes a consumer from telemarketing immediately upon an internal company-specific do-not-call request even though they closed a loan 4 months ago.',
        ],
        nonExamples: [
          'Filing a BSA Currency Transaction Report (CTR, $10,000 cash) instead of a SAR ($5,000+ suspicious mortgage fraud) when wire fraud is suspected.',
          'Tossing printed tri-merge credit reports intact into a lobby recycling bin instead of cross-cut shredding under the FACTA Disposal Rule.',
        ],
        misconception: 'Examinees frequently confuse the $10,000 cash CTR threshold with the $5,000 RMLO Suspicious Activity Report (SAR) threshold, or think an 18-month DNC transaction exception overrides a borrower direct internal opt-out.',
        dataRows: [
          ['FCRA & FACTA', 'Ch 7 = 10 yrs · Late/Foreclosure = 7 yrs · Credit Score Notice · Shred Disposal · Red Flags', 'Reporting a standard collection for 10 years or tossing paper credit pulls'],
          ['GLBA & BSA/AML', 'GLBA = Opt-out + Safeguards MFA + 30d breach · BSA SAR >=$5k in 30d, keep 5 yrs, NO tip-off', 'Telling an applicant a SAR was filed or using $10k as the SAR floor'],
          ['E-SIGN, MAP & DNC', 'E-SIGN = Affirmative consent · MAP Reg N = 24 mo ads · DNC = 18 mo closed / 3 mo inquiry', 'Assuming passive opt-out allows e-TRID or keeping ads only 12 months'],
        ],
        retrieval: [
          'State the exact dollar trigger, filing deadline, retention period, and confidentiality rule for a non-bank RMLO Suspicious Activity Report (SAR).',
          'How do GLBA Privacy Notices differ for a "customer" versus a "consumer," and what technical controls does the FTC Safeguards Rule mandate?',
        ],
        transfer: 'Lock down Domain 1 compliance numbers: FCRA 7/10 yrs, BSA SAR >=$5k / 30d / 5 yrs / zero tip-off, MAP ads 24 mo, DNC 18 mo / 3 mo (internal opt-out wins), and E-SIGN affirmative consent.',
        check: {
          prompt: 'What minimum suspicious-transaction dollar amount triggers a FinCEN Suspicious Activity Report (SAR) filing for a non-bank mortgage lender or broker?',
          choices: [
            '$5,000 or more',
            '$10,000 or more cash limit',
            '$25,000 or more fraud limit',
            '$50,000 or more wire limit',
          ],
          answerIndex: 0,
          rationale: 'FinCEN BSA/AML regulations require non-bank residential mortgage lenders and originators to file a SAR within 30 days whenever suspected illicit activity involves $5,000 or more.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: General Mortgage Knowledge',
    summary: 'Master conventional conforming vs. jumbo loans and GSE secondary markets, FHA/VA/USDA government financing, fixed-rate vs. ARM caps, buydowns and HECM reverse mortgages, amortization and discount points, and PMI/HPA cancellation and title/lien priority.',
    sections: [
      {
        heading: 'Conventional Conforming vs. Non-Conforming/Jumbo & Fannie Mae / Freddie Mac Secondary Market',
        keyTerms: ['FHFA conforming loan limit', 'Fannie Mae DU vs Freddie Mac LPA', 'Ginnie Mae full U.S. faith', 'warehouse line correspondent vs broker', 'Fannie Mae IPC 3% 6% 9% 2%'],
        content: 'Conventional mortgages are residential loans neither insured nor guaranteed by a federal agency (FHA, VA, or USDA). A conventional loan is "conforming" when its loan amount stays at or below annual baseline or high-cost-area ceilings set by the Federal Housing Finance Agency (FHFA) AND its credit, income, and collateral documentation meets Fannie Mae or Freddie Mac underwriting standards (evaluated through Fannie Mae Desktop Underwriter [DU] or Freddie Mac Loan Product Advisor [LPA]). Loans exceeding FHFA ceilings are non-conforming "jumbo" mortgages, while loans using alternative documentation (such as 12-month bank statements or DSCR) are non-QM / non-conforming portfolio products carrying tighter credit and reserve requirements because they cannot be sold to the GSEs. In the secondary mortgage market, Fannie Mae and Freddie Mac buy conforming conventional mortgages to replenish primary lender liquidity, whereas Ginnie Mae (a government corporation within HUD) guarantees timely P&I on mortgage-backed securities pooled strictly from government loans (FHA, VA, USDA) backed by the explicit full faith and credit of the U.S. government. Primary market channels include correspondent lenders (who fund in their own name via short-term warehouse lines before selling loans), pure wholesale brokers (who act as intermediaries closing in the lender name), and portfolio lenders, while MERS tracks electronic servicing assignments. Fannie Mae caps seller Interested Party Contributions (IPCs) at 3% (>90% LTV), 6% (75.01%–90% LTV), 9% (<=75% LTV) on primary/second homes, and strictly 2% across all LTVs on investment properties.',
        examples: [
          'A homebuyer putting 5% down (95% LTV) on a $400,000 conforming primary home faces a 3% ($12,000) Fannie Mae seller IPC ceiling.',
          'A non-bank mortgage banker draws on a commercial warehouse credit line to fund a $350,000 loan in its own name, then repays the line when Fannie Mae purchases the loan two weeks later.',
          'An investor purchasing a single-family rental at 75% LTV is limited to 2% maximum seller IPC regardless of putting 25% down.',
        ],
        nonExamples: [
          'Claiming Ginnie Mae purchases conventional conforming mortgages from local banks (Ginnie Mae guarantees MBS backed exclusively by government FHA/VA/USDA loans).',
          'Calling a $300,000 bank-statement non-QM loan "conforming" just because its dollar amount sits below the FHFA baseline limit.',
        ],
        misconception: 'Candidates frequently confuse Ginnie Mae with Fannie Mae/Freddie Mac, or assume "non-conforming" means only "jumbo"; a small loan that breaks GSE documentation guidelines is equally non-conforming.',
        dataRows: [
          ['Secondary Market', 'Fannie (DU) & Freddie (LPA) = Conventional · Ginnie Mae = Govt MBS (full U.S. faith)', 'Claiming Ginnie Mae originates retail loans or buys conventional loans'],
          ['Channel Roles', 'Correspondent = Funds own name (warehouse line) · Broker = Intermediary, table-funded', 'Assuming pure mortgage brokers service loans for 30 years'],
          ['Fannie Mae IPC Caps', 'Primary/2nd: 3% (>90% LTV) · 6% (75.01–90%) · 9% (<=75%) · Investment: 2% ALL LTVs', 'Allowing 6% seller concessions on a 95% LTV conventional or 2% rental'],
        ],
        retrieval: [
          'Contrast the roles and backing of Fannie Mae, Freddie Mac, and Ginnie Mae in the secondary mortgage market.',
          'List Fannie Mae maximum seller Interested Party Contribution percentages across all primary-residence LTV tiers and investment properties.',
        ],
        transfer: 'Remember "FHFA sets limits, Fannie=DU, Freddie=LPA, Ginnie=Government MBS full faith, Correspondent funds in own name, and IPC = 3/6/9 primary, 2% investment."',
        check: {
          prompt: 'Which secondary-market agency guarantees mortgage-backed securities backed exclusively by FHA, VA, and USDA loans with the explicit full faith and credit of the United States?',
          choices: [
            'Ginnie Mae (GNMA)',
            'Fannie Mae (FNMA conforming)',
            'Freddie Mac (FHLMC thrifts)',
            'Farmer Mac (agricultural credit)',
          ],
          answerIndex: 0,
          rationale: 'Ginnie Mae (Government National Mortgage Association) is a wholly owned U.S. government corporation inside HUD that guarantees MBS pooled strictly from government-backed loans.',
        },
      },
      {
        heading: 'FHA, VA & USDA Government Loan Programs, UFMIP, Funding Fees & Occupancy Rules',
        keyTerms: ['FHA 3.5% down 1.75% UFMIP', 'FHA 203(k) rehab and 6% IPC', 'VA COE funding fee residual income', 'VA 4% concessions and IRRRL', 'USDA Section 502 rural 29/41'],
        content: 'Government-backed loans expand homeownership through federal default insurance or guaranties—all requiring owner-occupied primary residency (generally moving in within 60 days for at least one year). FHA-insured loans (HUD Handbook 4000.1, AUS TOTAL Scorecard) allow 3.5% minimum down payment (96.5% LTV) with FICO >=580 (10% down for 500–579), permit 6% seller concessions, follow 31%/43% manual DTI benchmarks, charge a 1.75% Upfront MIP (UFMIP, financeable above base loan) plus annual MIP (lifetime if initial LTV >90%; 11 years if <=90%), and offer Section 203(k) rehabilitation loans and FHA Streamline refinances. VA-guaranteed loans reward eligible veterans, active-duty personnel, and surviving spouses verified by a Certificate of Eligibility (COE) with 0% down (100% LTV), NO monthly mortgage insurance, a 41% back-end benchmark paired with regional family-size Residual Income (no separate front-end cap), up to 4% extraordinary seller concessions beyond normal closing costs, VA IRRRL streamlined refinances (0.50% fee), and a financeable VA Funding Fee (e.g., 2.15% first use / 3.30% subsequent use at 0% down; WAIVED completely for veterans with VA service-connected disability). USDA Rural Development Section 502 Guaranteed loans (AUS GUS) provide 0% down in eligible rural areas for households <=115% of area median income, use 29%/41% manual ratios, and charge a 1.0% upfront guarantee fee plus 0.35% annual fee.',
        examples: [
          'On a $400,000 FHA purchase at 3.5% down ($14,000), the $386,000 base loan plus 1.75% UFMIP ($6,755) equals a $392,755 total loan amount.',
          'A veteran receiving VA service-connected disability compensation pays $0 VA Funding Fee on a 0%-down $450,000 primary home purchase.',
          'A rural household earning 105% of county median income uses a 0%-down $250,000 USDA loan financing the 1% upfront fee ($2,500) into a $252,500 loan.',
        ],
        nonExamples: [
          'Using a standard FHA, VA, or USDA purchase mortgage to acquire a non-owner-occupied vacation cabin or pure rental duplex.',
          'Expecting FHA annual MIP on a 3.5%-down 30-year loan to drop automatically once the loan reaches 78% LTV (it lasts for the life of the loan).',
        ],
        misconception: 'Examinees routinely confuse FHA 1.75% UFMIP (lifetime annual MIP when >90% LTV) with conventional HPA 78% PMI cancellation, or forget that VA has NO front-end DTI cap and relies heavily on residual income.',
        dataRows: [
          ['FHA Program', '3.5% down (>=580) · 1.75% UFMIP · Life MIP (>90% LTV) · 31/43 DTI · 6% seller cap', 'Applying HPA 78% automatic cancellation to FHA annual MIP'],
          ['VA Program', '0% down · COE · No monthly PMI · 2.15%/3.30% fee (disabled exempt) · 41% + Residual · 4%', 'Imposing a 28% front-end cap or charging disabled vets a funding fee'],
          ['USDA Sec 502', '0% down · Rural map + <=115% AMI · 1.0% upfront / 0.35% annual · 29/41 DTI · GUS', 'Financing commercial farms or urban properties with USDA Section 502'],
        ],
        retrieval: [
          'Compare down payment, upfront fee, monthly mortgage insurance, seller cap, and manual DTI benchmarks across FHA, VA, and USDA.',
          'Which veterans are completely exempt from the VA Funding Fee, and how does VA residual income supplement the 41% back-end ratio?',
        ],
        transfer: 'Memorize the government grid side by side: FHA (3.5% / 1.75% / 31-43 / 6%), VA (0% / 2.15% exempt disabled / 41+Residual / 4%), USDA (0% / 1.0% / 29-41 / rural+income).',
        check: {
          prompt: 'Which set of manual qualifying ratios corresponds to USDA Rural Development Section 502 Guaranteed mortgages?',
          choices: [
            '29% / 41%',
            '28% / 36% conventional standard',
            '31% / 43% HUD handbook standard',
            '35% / 50% subprime portfolio cap',
          ],
          answerIndex: 0,
          rationale: 'Standard manual USDA Section 502 guidelines specify 29% front-end housing and 41% back-end total debt-to-income ratios (versus 28/36 conventional and 31/43 FHA).',
        },
      },
      {
        heading: 'Fixed-Rate vs. ARM Index/Margin/Caps, Balloon, Interest-Only, Buydowns & HECM Reverse Mortgages',
        keyTerms: ['ARM Index plus Margin FIR', '2/2/5 and 5/2/5 rate caps', 'CHARM booklet & 210-240d notice', '2-1 temporary buydown qualification', 'HECM age 62 non-recourse tenure'],
        content: 'Mortgage products balance payment stability against initial affordability. Fixed-rate fully amortizing mortgages lock one interest rate and level P&I payment for 15–30 years. Adjustable-rate mortgages (ARMs, such as 5/1 or 7/6 hybrids) adjust after an introductory fixed period using a variable market Index (such as SOFR or CMT) plus a constant fixed lender Margin to produce the Fully Indexed Rate (FIR = Index + Margin), bounded by three-number Rate Caps (Initial / Periodic / Lifetime, e.g., 2/2/5 or 5/2/5) and a contractual floor. Regulation Z mandates delivering the CHARM Booklet within 3 business days of an ARM application, sending the initial adjustment notice 210–240 days before first reset, and sending subsequent notices 60–120 days prior. Non-traditional structures carry distinct risks: Interest-Only loans hold principal flat during the IO window before sharp payment shock; Balloon mortgages (e.g., 5/30) mature in a huge lump sum early; Option ARMs with payments below accruing interest cause negative amortization; Temporary Buydowns (such as 2-1 or 3-2-1) subsidize early payments via closing escrow funds while still requiring borrower qualification at the full note rate; and Home Equity Loans (closed-end, TRID-covered) differ from HELOCs (open-end revolving, TRID-exempt). For seniors aged 62 or older occupying a primary residence with substantial equity, FHA Home Equity Conversion Mortgages (HECM reverse mortgages) require HUD-approved counseling, offer Tenure (lifetime monthly), Term, lump-sum, or growing line-of-credit payouts, keep borrowers responsible for taxes/insurance/upkeep, and provide non-recourse protection so heirs never owe more than home value.',
        examples: [
          'A 5/1 ARM with 5.00% start rate, 2.75% margin, and 2/2/5 caps facing a 5.50% index (8.25% FIR) in Year 6 caps at 7.00% (+2% initial cap) and can never exceed 10.00% lifetime.',
          'A seller-funded 2-1 buydown on a 6.75% note rate yields effective payments at 4.75% (Yr 1), 5.75% (Yr 2), and 6.75% (Yr 3+), qualified at 6.75%.',
          'Under a HECM Tenure plan, an 88-year-old homeowner receives guaranteed equal monthly advances for life in the home with non-recourse FHA shortfall insurance.',
        ],
        nonExamples: [
          'Qualifying a 2-1 temporary buydown buyer using the Year 1 subsidized 4.75% payment rather than the full 6.75% note rate.',
          'Telling a senior HECM borrower they no longer need to pay county property taxes or homeowners insurance once the reverse mortgage closes.',
        ],
        misconception: 'Examinees often add the lifetime cap to the Year 6 adjusted rate instead of the INITIAL start rate, or confuse the 210–240 day INITIAL ARM reset notice with the 60–120 day SUBSEQUENT reset notice.',
        dataRows: [
          ['ARM Mechanics', 'FIR = Variable Index (SOFR/CMT) + Fixed Margin · Caps = Initial / Periodic / Lifetime', 'Adding lifetime cap to Year 6 rate instead of original start rate'],
          ['ARM Disclosures', 'CHARM Booklet <=3 bd of app · Initial reset 210–240 d · Subsequent resets 60–120 d', 'Swapping initial (210–240 d) and subsequent (60–120 d) notice windows'],
          ['HECM Reverse', 'Age >=62 · Primary home · HUD counseling · Non-recourse · Tenure (life) vs Term (yrs)', 'Claiming heirs pay shortfalls or borrower stops paying property taxes'],
        ],
        retrieval: [
          'Walk through an ARM Year 6 and Year 8 rate calculation using Index, Margin, periodic cap, and lifetime ceiling.',
          'Distinguish HECM Tenure versus Term plans, and explain what "non-recourse" means for the borrower estate.',
        ],
        transfer: 'Verify every ARM problem in three steps: (1) compute FIR = Index + Margin, (2) check prior rate + initial/periodic cap, (3) check start rate + lifetime cap—and pick the LOWEST of the three.',
        check: {
          prompt: 'How far in advance must a servicer send the Regulation Z notice before an ARM interest rate adjusts for the VERY FIRST time?',
          choices: [
            '210 to 240 days',
            '60 to 120 subsequent reset days',
            '30 to 45 short review days',
            '15 to 30 servicing transfer days',
          ],
          answerIndex: 0,
          rationale: 'Regulation Z Section 1026.20(d) requires delivering the initial ARM adjustment notice 210 to 240 days prior to the first adjusted payment due date (subsequent resets require 60–120 days).',
        },
      },
      {
        heading: 'Loan Terms, Amortization, Discount Points, Origination Fees & Prepayment Rules',
        keyTerms: ['promissory note vs deed of trust', 'amortization interest-principal split', 'discount points 1% breakeven', 'alienation acceleration defeasance', 'QM prepayment 2/2/1 3-yr cap'],
        content: 'Every residential mortgage pairs two core legal documents: the Promissory Note (personal written promise to repay principal and interest) and the Security Instrument—either a two-party Mortgage (mortgagor/mortgagee, judicial foreclosure) or a three-party Deed of Trust adding a neutral Trustee empowered for faster non-judicial foreclosure. Key security clauses include the Alienation ("Due-on-Sale") Clause preventing unapproved assumptions on conventional loans (whereas FHA and VA loans are assumable by qualified buyers), the Acceleration Clause calling full principal due upon default, and the Defeasance Clause releasing the lien upon payoff. Residential mortgage interest accrues daily and is paid IN ARREARS (May 1 payment covers April interest). In level-payment fully amortizing loans, each monthly payment equals constant P&I, with Month 1 interest = (Principal × Annual Rate) / 12 and Principal Reduction = P&I − Interest; every subsequent month interest shrinks and principal paydown accelerates. Comparing 15-year vs. 30-year schedules trades a higher monthly payment for massive lifetime interest savings. One Discount Point costs 1% of the loan amount to permanently buy down the note rate (Breakeven Months = Points Cost / Monthly Savings), whereas Lender Credits ("negative points") raise the note rate to offset closing costs, and Origination Fees pay lender overhead. Under Dodd-Frank QM rules, prepayment penalties are BANNED on ARMs, HPMLs, HOEPA, FHA, and VA loans—allowed solely on fixed-rate non-HPML QMs (with a non-penalty option offered), capped at 2% Year 1, 2% Year 2, and 1% Year 3 (zero after Year 3).',
        examples: [
          'On a $300,000, 30-year fixed loan at 6.00% ($1,798.65 P&I), Month 1 interest is $1,500.00 and principal reduction is $298.65, dropping Month 2 principal to $299,701.35.',
          'Paying 1.5 discount points ($4,500) on a $300,000 loan to save $75/month requires exactly $4,500 / $75 = 60 months (5 years) to break even.',
          'A fixed-rate non-HPML QM cannot charge a prepayment penalty exceeding 2% in Year 1, 2% in Year 2, 1% in Year 3, or 0% in Year 4+.',
        ],
        nonExamples: [
          'Subtracting the entire $1,798.65 Month 1 P&I payment from the $300,000 loan balance (only the $298.65 principal portion reduces unpaid balance).',
          'Adding a 3% prepayment penalty onto a 5/1 adjustable-rate QM or an FHA-insured loan (strictly prohibited by federal law).',
        ],
        misconception: 'Test-takers frequently confuse the Alienation Clause (due-on-sale upon title transfer) with the Acceleration Clause (calling full debt due upon payment default) or Defeasance Clause (releasing the lien at payoff).',
        dataRows: [
          ['Note & Clauses', 'Note = IOU · Deed of Trust = 3-party (Trustee) · Alienation = Sale · Acceleration = Default · Defeasance = Payoff', 'Swapping Alienation (transfer) with Acceleration (default)'],
          ['Amortization & Points', 'M1 Interest = (Bal × Rate)/12 · 1 Point = 1% Loan · Breakeven = Cost / Mo Savings', 'Computing points on purchase price instead of loan amount'],
          ['QM Prepayment Cap', 'Fixed non-HPML QM ONLY · Max 3 yrs: 2% Yr1 / 2% Yr2 / 1% Yr3 · Banned on FHA/VA/ARM/HOEPA', 'Allowing prepayment penalties on ARMs, FHA, or after Year 3'],
        ],
        retrieval: [
          'Calculate Month 1 interest, Month 1 principal curtailment, and Month 2 starting balance for a $400,000, 6% loan with a $2,398.20 P&I payment.',
          'Differentiate Alienation, Acceleration, Defeasance, and Subordination clauses in one crisp sentence each.',
        ],
        transfer: 'Verify amortization math cleanly: Interest = (Bal × Rate)/12, Principal = P&I − Interest, Points = Loan × pts%, Breakeven = Cost / Savings, and QM Prepay = 2/2/1 fixed-only.',
        check: {
          prompt: 'Which mortgage clause empowers the lender to demand immediate payoff of the entire remaining loan balance if the borrower transfers title without consent?',
          choices: [
            'Alienation (due-on-sale)',
            'Defeasance satisfaction release',
            'Subordination lien priority',
            'Exculpatory non-recourse term',
          ],
          answerIndex: 0,
          rationale: 'The Alienation (Due-on-Sale) Clause allows the creditor to call the full debt payable if the borrower conveys title without lender approval, blocking unauthorized assumptions.',
        },
      },
      {
        heading: 'PMI, HPA Automatic 78% / Borrower-Requested 80% Cancellation & Title / Lien Priority',
        keyTerms: ['PMI protects lender >80% LTV', 'HPA 80% request vs 78% auto', 'HPA amortization midpoint rule', 'LPMI vs 80-10-10 piggyback', 'property tax super-priority & subordination'],
        content: 'Private Mortgage Insurance (PMI) protects conventional lenders and investors against default losses whenever first-lien LTV exceeds 80%; it never insures the homeowner equity. Under the federal Homeowners Protection Act (HPA) governing borrower-paid PMI on single-family primary residences, homeowners who are current with a good payment history may submit a written request for PMI cancellation when principal reaches 80% of ORIGINAL value (lesser of purchase price or initial appraisal, subject to no value decline or junior liens), servicers MUST automatically terminate PMI when principal is first scheduled to reach 78% of original value on a current loan, and PMI MUST undergo final termination no later than the amortization midpoint (Month 180 of a 30-year loan). In contrast, Lender-Paid Mortgage Insurance (LPMI) embeds insurance into a permanently higher note rate and cannot cancel under HPA without refinancing, while 80-10-10 piggyback financing keeps the first lien at 80% LTV to avoid PMI (at 90% CLTV). Real estate title protection relies on one-time-premium Title Insurance—a mandatory Lender Policy shrinking with loan payoff and an optional Owner Policy safeguarding the buyer equity during ownership—conveyed via deeds ranging from the strongest General Warranty Deed down to the zero-warranty Quitclaim Deed, held in Severalty, Tenancy in Common (no survivorship), or Joint Tenancy / Tenancy by the Entirety (automatic Right of Survivorship). Lien priority follows chronological recording ("first in time, first in right"), EXCEPT statutory super-priority municipal property tax and special assessment liens (and sometimes relation-back mechanic liens) or voluntary Subordination Agreements signed by a junior HELOC lender during a first-mortgage refinance; a recorded Lis Pendens warns of pending title litigation.',
        examples: [
          'On a home purchased for $500,000 (appraised at $515,000), HPA original value is $500,000: borrower-requested PMI cancellation starts at $400,000 (80%) and automatic termination occurs at $390,000 (78%).',
          'Refinancing a first mortgage while keeping an existing $40,000 HELOC open requires a signed Subordination Agreement from the HELOC lender.',
          'Unpaid county property taxes recorded in Year 5 jump ahead of a Year 1 first mortgage in foreclosure priority.',
        ],
        nonExamples: [
          'Calculating HPA 78% automatic termination using 78% of the original LOAN amount instead of 78% of the original PROPERTY VALUE.',
          'Assuming Tenancy in Common automatically transfers a deceased co-owner share to the surviving co-owner outside probate (only Joint Tenancy / Entirety carry survivorship).',
        ],
        misconception: 'Test-takers frequently multiply 78% by the original loan amount instead of original property value (lesser of price or appraisal), or assume HPA cancels FHA annual MIP (HPA applies ONLY to conventional PMI).',
        dataRows: [
          ['HPA PMI Rules', 'Conventional ONLY · 80% written request · 78% automatic · Midpoint backstop (Mo 180) · Original value = lesser', 'Applying HPA to FHA MIP or using original loan balance instead of value'],
          ['Title & Deeds', 'Lender policy (mandatory, shrinks) vs Owner policy (optional) · General Warranty strongest · Quitclaim none', 'Thinking title insurance renews annually or lender policy protects buyer'],
          ['Liens & Estates', '1st in time except Property Tax super-priority · Subordination keeps HELOC 2nd · Joint Tenancy = Survivorship', 'Forgetting property tax super-priority or assigning survivorship to TIC'],
        ],
        retrieval: [
          'State the exact HPA balances for 80% requested and 78% automatic PMI termination on a $400,000 purchase appraised at $420,000.',
          'Explain why a Subordination Agreement is mandatory when refinancing a first mortgage behind an existing open HELOC.',
        ],
        transfer: 'Anchor Topic 2.5 cleanly: HPA = Conventional 80% request / 78% auto / Midpoint of ORIGINAL lesser value; Property Taxes ALWAYS trump first mortgages; Subordination keeps junior HELOCs in second position.',
        check: {
          prompt: 'Under the Homeowners Protection Act (HPA), at what scheduled LTV of original property value must a servicer automatically terminate conventional PMI on a current loan?',
          choices: [
            '78% LTV',
            '80% borrower-request level',
            '75% equity refinance level',
            '82% initial underwriting cap',
          ],
          answerIndex: 0,
          rationale: 'The Homeowners Protection Act mandates automatic PMI termination when the scheduled balance reaches 78% of original value (lesser of price or initial appraisal) if the borrower is current.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Mortgage Loan Origination & Underwriting',
    summary: 'Master URLA (Form 1003) intake and tri-merge credit rules, W-2/self-employed/rental income and asset qualification, front-end and back-end DTI and LTV/CLTV/HCLTV math, Sales Comparison/Cost/Income appraisals under AIR, and ATR/QM, closing prorations, and per-diem interest.',
    sections: [
      {
        heading: 'URLA (Form 1003) Application Intake, Tri-Merge Credit Analysis & Underwriting Red Flags',
        keyTerms: ['URLA Form 1003 and Declarations', 'tri-merge middle credit score', 'FICO 35% payment 30% utilization', 'Four Cs Credit Capacity Capital Collateral', 'IRS 4506-C and 10-day VVOE'],
        content: 'Mortgage underwriting begins with the Uniform Residential Loan Application (URLA, Fannie Mae Form 1003 / Freddie Mac Form 65), capturing personal identity, employment, income, assets, liabilities, Section 5 Declarations (occupancy intent, borrowed down payment, co-signed debts, pending lawsuits, bankruptcies, foreclosures), and HMDA demographic monitoring. Underwriters evaluate the Four Cs: Credit, Capacity, Capital, and Collateral. Tri-merge credit reports pull Equifax, Experian, and TransUnion scores: for a single borrower, underwriting uses the MIDDLE score; for joint borrowers, it uses the LOWER of the two middle scores. Standard FICO weights are 35% payment history, 30% amounts owed/utilization, 15% credit history length, 10% new inquiries (deduplicating mortgage rate-shopping pulls within 14–45 days into one inquiry), and 10% credit mix. Standard credit reports remain valid for 120 days prior to the note date, while IRS Form 4506-C authorizes official IRS tax transcript verification and lenders must perform a final Verbal VOE within 10 business days of closing for W-2 borrowers. Underwriting rules distinguish installment loans with <=10 payments remaining (generally excludable on conventional loans) from automotive LEASES (ALWAYS included regardless of remaining months because leases require replacement), enforce bankruptcy waiting periods (4 years Chapter 7 conventional vs. 2 years FHA/VA), and require immediate DTI re-underwriting whenever a pre-closing credit refresh uncovers undisclosed new debt or fabricated paystubs.',
        examples: [
          'Joint borrowers with middle scores of 745 and 688 are qualified and priced using the lower middle score of 688.',
          'An auto installment loan with 8 payments left may be excluded under Fannie Mae guidelines, whereas an auto lease with 6 months left MUST remain in DTI.',
          'A paystub showing suspiciously round-dollar federal withholding and wrong 7.65% FICA math triggers an immediate income-fraud audit via IRS 4506-C and independent VOE.',
        ],
        nonExamples: [
          'Averaging a sole borrower three bureau scores instead of taking the middle score.',
          'Ignoring a $15,000 furniture financing line opened three days before closing because the initial credit report is less than 120 days old.',
        ],
        misconception: 'Examinees frequently apply the 10-or-fewer-payments exclusion to automotive leases; auto leases MUST ALWAYS be included in back-end DTI even if only 2 payments remain.',
        dataRows: [
          ['Credit Scoring', 'Single = Middle score · Joint = Lower middle score · FICO = 35% Pay + 30% Owed = 65%', 'Averaging all three scores or picking the higher co-borrower score'],
          ['Debt Treatment', 'Installment <=10 mo = May exclude · Auto LEASE = ALWAYS include · New pre-closing debt = Re-run', 'Excluding a 6-month remaining car lease under the 10-month rule'],
          ['Verification Clocks', 'Credit report valid 120 d · VVOE <=10 bd pre-closing · IRS 4506-C · Ch 7 wait: 4yr Conv / 2yr FHA', 'Confusing Form 1003 (URLA) with Form 1004 (URAR Appraisal)'],
        ],
        retrieval: [
          'Determine the representative credit score for joint borrowers with scores (760/745/730) and (672/688/705).',
          'Why are automotive leases treated differently from standard auto installment loans with 8 payments remaining?',
        ],
        transfer: 'Check every intake file systematically: Form 1003 -> Lower Middle FICO -> Four Cs -> Include ALL leases & new debt -> 4506-C transcripts + 10-day VVOE.',
        check: {
          prompt: 'When two co-borrowers apply jointly and each has three tri-merge FICO scores, which representative score governs traditional agency underwriting?',
          choices: [
            'Lower middle score',
            'Higher middle credit score',
            'Arithmetic mean of six scores',
            'Lowest single outlier score',
          ],
          answerIndex: 0,
          rationale: 'Under standard Fannie Mae, Freddie Mac, and FHA guidelines, each applicant middle score is identified first, and the LOWER of the two middle scores serves as the representative credit score.',
        },
      },
      {
        heading: 'Income & Asset Qualification: W-2, Self-Employed Schedule C/1040, Rental 75% Rule, Gift Funds & Reserves',
        keyTerms: ['biweekly x26/12 & hourly x40x52/12', 'self-employed 25% & depreciation add-back', 'declining income lower-year rule', 'rental 75% vacancy & 25% gross-up', 'gift letter large deposits & reserves'],
        content: 'Accurate Capacity and Capital underwriting requires converting every pay structure into reliable gross monthly qualifying income. Salaried biweekly pay uses (Pay × 26) / 12 (never × 2!), semi-monthly uses Pay × 2, and full-time hourly uses (Hourly × 40 × 52) / 12. Variable earnings (overtime, bonus, commission) require a 2-year stable or increasing history averaged over 24 months; if variable or self-employed income is DECLINING, underwriters CANNOT average the higher prior year and must use at most the lower recent year while verifying stabilization. Any borrower owning >=25% of a business is self-employed requiring two years of personal/business tax returns, adding back non-cash Schedule C expenses (depreciation, depletion, home-office) to net profit. Rental income without Schedule E history applies a 75% vacancy/maintenance factor (Gross Rent × 0.75); verifiable non-taxable income (e.g., tax-free Social Security or child support continuing >=3 years) may be grossed up up to 25% on conventional loans (15% FHA). Verified Capital requires two full monthly bank statements (60 days); any single unsourced "large deposit" (>50% of gross monthly income conventional; >1% value FHA) must be sourced or backed out, unsecured cash advances and "mattress money" are strictly ineligible for down payment, and family gift funds require an eligible non-interested donor (NEVER seller, builder, agent, or MLO), a signed no-repayment gift letter, and a full transfer paper trail. Post-closing liquid PITI reserves measure verified assets left AFTER closing.',
        examples: [
          'Biweekly gross pay of $2,400 converts to ($2,400 × 26) / 12 = $5,200.00/month—identical to $30/hour × 40 × 52 / 12 = $5,200.00/month.',
          'A duplex unit leased at $2,400/month contributes $2,400 × 0.75 = $1,800.00 gross qualifying rental income before PITI.',
          'Non-taxable Social Security of $2,000/month can be grossed up 25% under Fannie Mae to $2,500.00/month.',
        ],
        nonExamples: [
          'Multiplying biweekly paychecks by 2 (24 checks) instead of 26/12, understating monthly income by an entire month of pay per year.',
          'Accepting a $1,500 credit card cash advance or a down-payment "gift" from the home seller toward the borrower minimum investment.',
        ],
        misconception: 'Test-takers routinely average declining 2-year self-employed earnings (always use the LOWER recent year when declining!) or confuse biweekly (× 26 / 12) with semi-monthly (× 2).',
        dataRows: [
          ['Pay Conversions', 'Biweekly = × 26 / 12 · Semi-monthly = × 2 · Hourly = Rate × 40 × 52 / 12 · 2-Yr Var = Sum / 24', 'Multiplying biweekly pay by 2 or averaging declining self-employed profit'],
          ['Special Income', 'Self-Emp >=25% (+Depreciation) · Rental = 75% · Non-Taxable Gross-Up = 25% Conv / 15% FHA · >=3 yr cont.', 'Grossing up taxable W-2 wages or counting 100% of gross lease rent'],
          ['Assets & Gifts', '60-day statements · Source large deposits · Gift = Family + No-Repay Letter + Trail · NO cash advances', 'Allowing seller/realtor gifts or unverified cash ("mattress money")'],
        ],
        retrieval: [
          'Calculate qualifying monthly income for $2,400 biweekly pay, $7,200/$9,600 2-year overtime, and $2,400 gross duplex rent.',
          'List the three mandatory documentation items required for an acceptable down payment gift and name four prohibited gift donors.',
        ],
        transfer: 'Run the exact underwriting formulas every time: Biweekly × 26/12, Declining = Lower Year Only, Rental × 0.75, Non-Taxable × 1.25 (Conv), and Gift = Relative + No Repayment + Paper Trail.',
        check: {
          prompt: 'What is the qualifying gross monthly income of a full-time W-2 employee earning $2,400 biweekly (every two weeks)?',
          choices: [
            '$5,200.00',
            '$4,800.00 semi-monthly amount',
            '$5,600.00 overtime projection',
            '$4,600.00 net take-home pay',
          ],
          answerIndex: 0,
          rationale: 'Biweekly payroll pays 26 times per year: ($2,400 × 26) / 12 = $62,400 / 12 = $5,200.00 gross monthly qualifying income.',
        },
      },
      {
        heading: 'Qualifying Ratios: Front-End Housing & Back-End Total DTI, PITI & LTV/CLTV/HCLTV',
        keyTerms: ['front-end housing PITIA ratio', 'back-end total DTI ratio', 'lesser of purchase price or appraisal', 'LTV vs CLTV vs HCLTV', 'compensating factors & payment shock'],
        content: 'Qualifying ratios translate borrower income, debt, and property equity into crisp risk measurements. Front-End (Housing) Ratio equals Total Proposed Monthly Housing Expense (PITIA: Principal, Interest, monthly Property Taxes, monthly Hazard/Flood Insurance, monthly PMI/MIP, and mandatory HOA/Condo dues) divided by GROSS pre-tax monthly income. Back-End (Total DTI) Ratio equals (PITIA + all recurring monthly debt obligations: minimum credit cards, installment loans, auto leases, student loans [0.5% FHA / 1.0% Fannie if deferred with $0 shown], alimony, and child support—EXCLUDING utilities, groceries, cell phones, and auto insurance) divided by gross monthly income. Classic manual ratio benchmarks are 28%/36% (Conventional), 31%/43% (FHA), 29%/41% (USDA), and 41% back-end + Residual Income (VA); when solving for maximum PITI, ALWAYS enforce the LOWER of the front-end ceiling or back-end remainder. Co-signed contingent liabilities may be excluded only with 12 consecutive canceled checks proving the primary obligor paid on time, and blank-payment revolving cards default to 5% of balance under Fannie Mae. Equity ratios measure collateral cushion: on a PURCHASE, always divide by the LESSER of purchase price or appraised value (refinances use current appraised value). LTV = First Lien / Value; CLTV = (First Lien + Drawn Junior Balance) / Value; HCLTV = (First Lien + Full HELOC Credit Limit) / Value. Verified compensating factors (3–6+ months liquid reserves, low payment shock, high FICO) can support manual exceptions.',
        examples: [
          'On $8,000 gross monthly income with $2,240 PITIA and $640 other debts, front-end DTI = 28.0% and back-end DTI = 36.0%.',
          'Buying a $420,000 home that appraises at $400,000 with a $320,000 loan yields LTV = $320,000 / $400,000 = 80.0% (lesser value rule).',
          'A $300,000 first mortgage plus a $60,000 HELOC limit ($20,000 drawn) on a $400,000 home yields 75% LTV, 80% CLTV, and 90% HCLTV.',
        ],
        nonExamples: [
          'Including monthly electricity, groceries, or car insurance inside back-end DTI, or excluding mandatory condo HOA dues from front-end PITIA.',
          'Using the higher $420,000 contract price instead of the $400,000 appraised value to calculate purchase LTV.',
        ],
        misconception: 'Candidates frequently confuse CLTV (drawn subordinate balance) with HCLTV (full open HELOC credit limit), or forget to take the LOWER of front-end vs. back-end capacity when calculating maximum qualifying PITI.',
        dataRows: [
          ['DTI Ratios', 'Front = PITIA / Gross · Back = (PITIA + Debts) / Gross · Conv 28/36 · FHA 31/43 · USDA 29/41', 'Omitting HOA dues from PITIA or including utility/grocery bills in DTI'],
          ['LTV / CLTV / HCLTV', 'Purchase = Lesser of Price/Appraisal · LTV = 1st · CLTV = 1st+Drawn · HCLTV = 1st+HELOC Limit', 'Dividing by higher purchase price or swapping drawn CLTV with full HCLTV'],
          ['Debt Edge Rules', 'Blank card = 5% bal · Deferred student = 0.5% FHA / 1% Conv · Co-signed = 12 mo proof to exclude', 'Omitting deferred student loans or excluding co-signed debt via verbal letter'],
        ],
        retrieval: [
          'Compute maximum qualifying PITI for a borrower earning $10,000/month with $1,400 other debts under classic 28%/36% guidelines.',
          'Distinguish LTV, CLTV, and HCLTV numerically using a $400,000 home, $300,000 first lien, and $60,000 HELOC ($20,000 drawn).',
        ],
        transfer: 'Apply the three golden ratio laws: (1) GROSS income in denominator, (2) LESSER of price/appraisal for purchase LTV, and (3) LOWER of front-end vs. back-end cap for max PITI.',
        check: {
          prompt: 'On a $400,000 appraised property with a $300,000 first mortgage and a $60,000 HELOC ($20,000 currently drawn), what is the exact HCLTV?',
          choices: [
            '90.0%',
            '80.0% drawn combined ratio',
            '75.0% first-lien base ratio',
            '85.0% average credit ratio',
          ],
          answerIndex: 0,
          rationale: 'HCLTV (Home Equity Combined Loan-to-Value) adds the first mortgage ($300,000) plus the ENTIRE maximum HELOC credit limit ($60,000) divided by value ($400,000) = 90.0%.',
        },
      },
      {
        heading: 'Property Appraisal Approaches (Sales Comparison, Cost, Income) & HVCC / AIR Independence',
        keyTerms: ['Sales Comparison CBS CIA rule', 'Cost Approach minus depreciation plus land', 'Income Approach GRM valuation', 'AIR HVCC Reg Z 1026.42 firewall', 'USPAP and FHA Minimum Property Standards'],
        content: 'Independent collateral appraisal protects both borrower and investor under USPAP (Uniform Standards of Professional Appraisal Practice) using standardized Fannie Mae forms (Form 1004 URAR for single-family, Form 1073 Condo, Form 1025 2–4 units). All three valuation approaches rest on the Principle of Substitution (a prudent buyer pays no more than an equally desirable substitute): (1) Sales Comparison Approach—primary for 1–4-unit homes—adjusts >=3 recent closed comparables toward the subject via "CBS / CIA" (Comparable Better = Subtract; Comparable Inferior = Add; NEVER adjust the subject); (2) Cost Approach—ideal for new construction or unique properties—calculates Reproduction/Replacement Cost New minus Accrued Depreciation (Physical wear, Functional layout obsolescence, or incurable External/economic off-site obsolescence) PLUS non-depreciating Land Value; and (3) Income Approach—for investment rentals—multiplies Gross Monthly Rent by the neighborhood Gross Rent Multiplier (GRM). During Reconciliation, the appraiser analytically weights the strongest approach and comparables rather than taking a mechanical average, while respecting Progression (modest home lifted by grand neighbors) and Regression (over-improved home pulled down). FHA appraisals additionally inspect attics, crawlspaces, utilities, and pre-1978 peeling lead-based paint against HUD Minimum Property Standards. Under Appraiser Independence Requirements (AIR, successor to HVCC) and Regulation Z Section 1026.42, commissioned MLOs, brokers, and agents are STRICTLY BARRED from choosing appraisers, hinting at target values, or appraisal shopping—permitting ONLY formal factual reconsideration requests through segregated AMC/compliance channels.',
        examples: [
          'If a comparable sold for $410,000 with a $15,000 garage that the subject lacks, subtract $15,000 from the comparable to reach $395,000 (CBS).',
          'Under the Cost Approach, $340,000 cost new − $20,000 depreciation + $90,000 land value = $410,000.',
          'An investment duplex earning $3,000/month gross rent in a 135 GRM neighborhood indicates $3,000 × 135 = $405,000 value.',
        ],
        nonExamples: [
          'Adjusting the subject property upward by $15,000 instead of adjusting the comparable downward.',
          'Calling an appraiser directly to demand an $18,000 value bump or ordering a second appraisal to shop for a higher number.',
        ],
        misconception: 'Test-takers frequently reverse CBS/CIA adjustments (always adjust the COMPARABLE, never the subject!) or confuse Functional obsolescence (internal outdated layout) with External obsolescence (external highway/airport—incurable).',
        dataRows: [
          ['3 Valuation Methods', 'Sales Comp (1–4 unit; CBS/CIA) · Cost (New − Depr + Land) · Income (Rent × GRM)', 'Adjusting the subject property or subtracting land value in Cost Approach'],
          ['Depreciation Types', 'Physical (wear/roof) · Functional (bad interior layout) · External (highway/off-site, incurable)', 'Labeling a nearby highway as functional obsolescence instead of external'],
          ['AIR & FHA Standards', 'AIR = Firewall (NO MLO selection/coercion; factual ROV ok) · FHA = HUD safety/peeling pre-1978 paint', 'Ordering a second appraisal solely because the first came in low'],
        ],
        retrieval: [
          'Apply CBS/CIA to adjust a $410,000 comparable with a $15,000 superior garage, and compute Cost Approach value with $340k cost, $20k depr, and $90k land.',
          'What actions are strictly prohibited under AIR / Reg Z Section 1026.42, and what single factual reconsideration pathway remains lawful?',
        ],
        transfer: 'Drill the appraisal mantras: "CBS/CIA—never touch the subject," "Cost = New − Depr + Land," "Income = Rent × GRM," "External = outside & incurable," and "AIR firewall = zero MLO coercion."',
        check: {
          prompt: 'In the Cost Approach to appraisal, a property has a $340,000 reproduction cost new, $20,000 physical depreciation, and a $90,000 site land value. What is the indicated value?',
          choices: [
            '$410,000',
            '$450,000 adding depreciation',
            '$320,000 excluding land value',
            '$230,000 subtracting land site',
          ],
          answerIndex: 0,
          rationale: 'Cost Approach value equals Cost New ($340,000) minus Accrued Depreciation ($20,000) plus non-depreciating Land Value ($90,000) = $410,000.',
        },
      },
      {
        heading: 'ATR / QM Standards, Closing Prorations, Per-Diem Prepaid Interest, Cash-to-Close & Settlement',
        keyTerms: ['ATR eight verification factors', 'General QM 3% points cap & Safe Harbor', 'per-diem prepaid interest /365', 'arrears vs prepaid tax prorations', 'Cash to Close & TIP Page 5'],
        content: 'Dodd-Frank Ability-to-Repay (ATR, 12 CFR 1026.43) requires creditors to verify eight underwriting factors in good faith before closing a residential mortgage: (1) income/assets, (2) current employment, (3) covered-loan payment, (4) simultaneous loans, (5) taxes/insurance/HOA, (6) current debts/alimony/child support, (7) DTI or residual income, and (8) credit history—exposing violators to up to 3 years finance-charge damages plus a lifetime foreclosure defense. General Qualified Mortgages (QMs) confer ATR Safe Harbor (<1.5% over APOR first lien) or Rebuttable Presumption (1.50%–2.24% over APOR) while banning toxic features (no negative amortization, no interest-only, no balloon, no term >30 years) and capping covered points and fees at 3% of loan amount (e.g., $9,000 on $300,000). At settlement—whether wet-funding (disbursed at closing table) or dry-funding/escrow (disbursed after recording)—MLOs must master closing math. Per-Diem Prepaid Interest = (Loan × Annual Rate) / 365 × Remaining Days in Closing Month (pushing the first regular P&I due date to the 1st of the second following month, e.g., April 18 close -> June 1 first payment). Tax and HOA Prorations follow one simple rule: ARREARS items unpaid by seller = Debit Seller / Credit Buyer; PREPAID advance items already paid by seller = Debit Buyer / Credit Seller. Cash to Close (CD Page 3) = Down Payment + Closing Costs & Prepaids − Earnest Money Deposit − Seller/Lender Credits, while CD Page 5 reports APR, Finance Charge, Total of Payments, and TIP (Total Interest Percentage = lifetime interest / loan amount).',
        examples: [
          'On a $365,000 loan at 6.00% closing June 21 (10 inclusive days through June 30), per-diem is $60.00/day and prepaid interest is $600.00, with first payment due August 1.',
          'Annual property taxes of $3,600 paid in arrears on a May 1 closing (120/360 days seller owned) produce a $1,200 debit to seller and $1,200 credit to buyer.',
          'Down payment $40,000 + Closing Costs $9,000 − Earnest Money $5,000 − Seller Credit $3,000 = $41,000 exact Cash to Close.',
        ],
        nonExamples: [
          'Assuming a buyer who closes on April 18 with prepaid interest through April 30 owes their first monthly mortgage payment on May 1 (first payment is June 1!).',
          'Crediting the seller on unpaid arrears property taxes instead of debiting the seller for the days they owned the property.',
        ],
        misconception: 'Examinees constantly flip Arrears vs. Prepaid prorations; always ask "Who keeps the bill?" If the BUYER must pay the future arrears bill, the SELLER owes the buyer (Debit Seller / Credit Buyer); if the SELLER already prepaid, the BUYER reimburses the seller (Debit Buyer / Credit Seller).',
        dataRows: [
          ['ATR & General QM', '8 ATR factors · QM bans IO/NegAm/Balloon/>30yr · 3% points cap · Safe Harbor <1.5% APOR', 'Using 5% (HOEPA) instead of 3% for the QM points-and-fees ceiling'],
          ['Per-Diem & 1st Pay', 'Per-Diem = (Loan × Rate) / 365 · First payment = 1st of 2nd following month (Apr 18 -> Jun 1)', 'Setting the first regular payment on May 1 after an April 18 closing'],
          ['Prorations & Cash', 'Arrears = Dr Seller / Cr Buyer · Prepaid = Dr Buyer / Cr Seller · Cash = Down+Costs−EMD−Credits', 'Reversing arrears vs prepaid debits/credits or forgetting earnest money'],
        ],
        retrieval: [
          'Compute daily per-diem and 15-day prepaid interest on a $292,000 loan at 5.00% (365-day year), and identify the first payment date for an October 14 close.',
          'List the four toxic loan features strictly prohibited in a General Qualified Mortgage and state the 3% points cap and 1.5% APOR Safe Harbor threshold.',
        ],
        transfer: 'Verify every settlement item cleanly: QM = 8 ATR factors + 3% cap + <1.5% Safe Harbor; Per-Diem = Loan×Rate/365; Arrears = Dr Seller/Cr Buyer; Cash to Close = Down+Costs−EMD−Credits.',
        check: {
          prompt: 'A $365,000 mortgage at 6.00% closes on June 21 with 10 days of prepaid interim interest (365-day year). What is the exact prepaid interest charge at closing?',
          choices: [
            '$600.00',
            '$500.00 at five percent rate',
            '$700.00 at seven percent rate',
            '$540.00 using nine closing days',
          ],
          answerIndex: 0,
          rationale: 'Per-diem interest equals ($365,000 × 0.06) / 365 = $60.00 per day; multiplying $60.00 by 10 days yields exactly $600.00 in prepaid interim interest.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Ethics, Fraud Prevention & Uniform State Content / SAFE Act',
    summary: 'Master SAFE Act licensing, NMLS ID, 20-hr PE and 8-hr CE, state regulatory examinations, surety bonds, Temporary Authority and enforcement, anti-steering and ethical lending, mortgage fraud schemes, and record retention, advertising trigger terms, and cybersecurity safeguards.',
    sections: [
      {
        heading: 'SAFE Act Licensing, NMLS Unique Identifier, 20-Hr Pre-Licensing, 8-Hr CE & Background/Credit Standards',
        keyTerms: ['CSBS AARMR NMLS MU4', '20-hr PE 3-3-2-12 breakdown', '8-hr CE 3-2-2-1 Successive Years', '75% test 30d/180d & 5-yr lapse', '7-yr felony & lifetime dishonesty ban'],
        content: 'Title V of HERA—the SAFE Mortgage Licensing Act of 2008—created the Nationwide Multistate Licensing System & Registry (NMLS), operated jointly by CSBS and AARMR under CFPB oversight (Regulation G for federally registered depository bank MLOs; Regulation H for state-licensed non-bank MLOs). A Mortgage Loan Originator is an individual who for compensation or gain takes a residential mortgage application OR offers/negotiates loan terms (exempting immediate-family/own-residence seller financing, licensed attorneys acting incidentally, real estate agents earning no loan pay, and supervised W-2 clerical processors—NOT independent contractor processors working for multiple firms). State-licensed MLOs submit Form MU4 (MU1 company, MU2 control person, MU3 branch), receive one permanent lifetime NMLS Unique Identifier required on all applications, TRID disclosures, and ads, pass FBI fingerprinting and holistic credit/financial-responsibility vetting (medical debt or a credit score alone CANNOT auto-deny, whereas unpaid tax liens, non-medical judgments, recent foreclosures, or patterns of serious delinquency can), and satisfy strict felony bars: NO felony within the past 7 years AND NO felony at ANY time in history involving fraud, dishonesty, breach of trust, or money laundering. Education requires 20 hours Pre-Licensing (3 Federal, 3 Ethics, 2 Non-Traditional, 12 Electives) and 8 hours annual CE (3 Federal, 2 Ethics, 2 Non-Traditional, 1 Elective; Successive Years Rule bars repeating the exact same course two years straight; zero carryover). The National Test requires 75% to pass, with 30-day waits after failures 1–2 and a 180-day wait after 3 consecutive failures, expiring after 5 consecutive unlicensed years. Annual renewal runs November 1–December 31, and licensing is strictly required in EVERY state where financed properties sit.',
        examples: [
          'A newly hired non-bank MLO completes 20-hr PE (3-3-2-12), passes the National Test at 82%, submits MU4 with fingerprints, and secures company sponsorship before taking applications.',
          'An MLO who fails the SAFE National Test on attempts 1, 2, and 3 waits 30 days, 30 days, and then 180 full days before attempt 4.',
          'An independent contract processor working for three different mortgage brokers MUST obtain an active state MLO license.',
        ],
        nonExamples: [
          'Assuming passing the Uniform State Content National Test lets an MLO licensed in Texas originate mortgages on homes located in Florida without holding a Florida license.',
          'Carrying 4 surplus CE hours earned in 2026 forward into 2027 renewal (NMLS prohibits CE hour carryover).',
        ],
        misconception: 'Candidates frequently confuse Registered MLOs (bank employees: NMLS ID + fingerprints, EXEMPT from 20-hr PE, exam, and 8-hr CE) with State-Licensed MLOs (non-bank: must complete PE, exam, CE, bond, and state sponsorship).',
        dataRows: [
          ['Education Hours', 'PE 20 hrs = 3 Fed / 3 Ethics / 2 NonTrad / 12 Elec · CE 8 hrs = 3 / 2 / 2 / 1 (No repeat/carry)', 'Reversing PE 3-3-2-12 with CE 3-2-2-1 or carrying surplus CE hours'],
          ['Exam & Renewal', 'Pass >=75% · Fail waits: 30d / 30d / 180d · 5-yr lapse = Retake · Renew Nov 1–Dec 31', 'Using 70% passing or forgetting the 180-day wait after 3rd failure'],
          ['Felony & Reg vs Lic', 'NO felony <=7 yrs · NO lifetime fraud/dishonesty felony · Registered Bank MLO exempt from PE/CE/Exam', 'Thinking medical collections auto-bar or bank MLOs need 8-hr annual CE'],
        ],
        retrieval: [
          'Recite the exact hourly breakdown of 20-hour PE versus 8-hour annual CE and explain the NMLS Successive Years Rule.',
          'Contrast the felony disqualification rules with financial-responsibility credit exceptions under Model State Law.',
        ],
        transfer: 'Lock in the SAFE Act digits: 20 PE (3-3-2-12), 8 CE (3-2-2-1), 75% pass, 30/30/180 fail waits, 5-yr test expiration, 7-yr/lifetime felony bars, Nov 1–Dec 31 renewal, MU4 individual.',
        check: {
          prompt: 'After failing the NMLS SAFE MLO National Test three consecutive times, how many days must a candidate wait before sitting for a fourth attempt?',
          choices: [
            '180 days',
            '30 initial retake waiting days',
            '90 quarterly retake waiting days',
            '365 full annual waiting days',
          ],
          answerIndex: 0,
          rationale: 'NMLS testing rules impose a 30-day waiting period after the first and second failed attempts and a mandatory 180-day (6-month) wait after every third consecutive failure.',
        },
      },
      {
        heading: 'State Regulatory Authority, Examinations, Surety Bonds, Temporary Authority & Enforcement',
        keyTerms: ['Temporary Authority 120-day max', 'Surety Bond consumer protection', 'Mortgage Call Report quarterly', 'Commissioner $25000 penalty & exams', 'NMLS Consumer Access & MU4 updates'],
        content: 'State mortgage commissioners enforce the SAFE Act Model State Law with sweeping supervisory and disciplinary authority. Before originating, every state-licensed MLO must be actively sponsored in NMLS by a licensed employer and covered by a Surety Bond (or state recovery fund) scaled to loan volume to reimburse harmed consumers or cover regulatory penalties—never protecting the MLO personal income. Licensed companies must file quarterly Mortgage Call Reports (MCRs) through NMLS covering loan pipelines and financial condition, keep Form MU4 updated promptly (typically 10–30 days for name, address, employment, or legal changes—never creating a second NMLS ID), and stay publicly searchable on NMLS Consumer Access. Under federal Section 106 Temporary Authority (TA), an eligible MLO who either worked as a federally registered bank MLO for >=1 year moving to a non-bank lender OR held an active state MLO license for >=30 days moving to a new state may originate for up to 120 days while the new state application is pending—UNLESS they have ever had an MLO application denied, a license revoked/suspended, a cease-and-desist order, or a disqualifying criminal conviction. State commissioners may conduct scheduled or unannounced examinations at the LICENSEE expense, subpoena records, issue Cease and Desist Orders or emergency Summary Suspensions (with prompt due-process hearing rights), assess civil money penalties up to $25,000 per violation, order consumer restitution, and suspend (temporary freeze) or revoke (permanent termination) licenses, backed by CFPB backstop authority under Regulation H.',
        examples: [
          'A bank MLO registered cleanly for 2 years moves to a non-bank mortgage company and originates legally for up to 120 days under Temporary Authority while passing PE and the SAFE exam.',
          'A state banking examiner arrives unannounced to inspect closed loan files; GLBA explicitly allows supervisory access, and the licensee pays reasonable exam costs.',
          'A commissioner assesses $25,000 per violation plus a Cease and Desist Order against an entity originating without active state sponsorship.',
        ],
        nonExamples: [
          'Granting 120-day Temporary Authority to an applicant whose MLO license was previously suspended in another state.',
          'Waiting until the November 1 annual renewal portal opens to report a legal name change or new home address on Form MU4.',
        ],
        misconception: 'Examinees frequently assume a Surety Bond protects the MLO from lawsuits (it protects CONSUMERS and the STATE, and the surety company seeks reimbursement from the licensee!) or mistake 30 days (prior state license rule) for 120 days (TA origination duration).',
        dataRows: [
          ['Temporary Authority', 'Max 120 days · Eligible: Bank Reg >=1 yr OR State Lic >=30 d · Barred if prior denial/revocation/C&D', 'Giving TA to someone with a past license suspension or extending past 120d'],
          ['Oversight & MCR', 'Quarterly MCR in NMLS · Prompt MU4 updates · Surety Bond protects public · NMLS Consumer Access', 'Filing MCR annually (HMDA is annual; MCR is QUARTERLY!)'],
          ['Enforcement Powers', 'Exams at licensee cost · Subpoenas · Cease & Desist · Summary Suspension · Up to $25k/violation', 'Claiming state regulators need a federal warrant or can sentence prison'],
        ],
        retrieval: [
          'State the exact eligibility prerequisites, 120-day limit, and automatic disqualifiers for SAFE Act Temporary Authority.',
          'Contrast license Suspension versus Revocation, and explain who pays for state compliance examinations and whom Surety Bonds protect.',
        ],
        transfer: 'Anchor state regulatory powers cleanly: TA = 120d (1yr bank / 30d state, clean history), MCR = Quarterly, Penalty = $25k/violation, Surety Bond = protects public, Exam cost = paid by licensee.',
        check: {
          prompt: 'What is the maximum number of days an eligible MLO may originate loans under SAFE Act Temporary Authority while a new state license application is pending?',
          choices: [
            '120 days',
            '30 initial licensing transition days',
            '60 temporary grace period days',
            '180 semi-annual extension days',
          ],
          answerIndex: 0,
          rationale: 'Federal Temporary Authority (Section 106) grants eligible transitioning MLOs up to 120 days from application submission to originate while their target state application is processed.',
        },
      },
      {
        heading: 'Ethical Lending, Steering Prohibition, Dual Compensation Bans & Consumer Protection',
        keyTerms: ['Anti-Steering Safe Harbor 3 options', 'UDAAP deceptive three-prong test', 'loan flipping equity stripping packing', 'Net Tangible Benefit & zero arbitration', 'no blank signatures & CPA/attorney referral'],
        content: 'Ethical mortgage origination places informed consumer welfare ahead of originator profit. Under Regulation Z Section 1026.36(e), MLOs are forbidden from steering borrowers into higher-cost loans to raise compensation; the Anti-Steering Safe Harbor protects originators who present THREE distinct options for each transaction type (fixed, ARM, reverse) the consumer expresses interest in from creditors they regularly work with: (1) lowest interest rate, (2) lowest interest rate without risky features (negative amortization, prepayment penalty, IO, balloon, demand), and (3) lowest total dollar discount points and origination fees. Federal UDAAP standards bar Unfair, Deceptive (material claim/omission likely to mislead a reasonable consumer), or Abusive practices, outlawing bait-and-switch rate quotes, predatory loan flipping/churning (violating Net Tangible Benefit tests), equity stripping (asset-based lending ignoring ATR), and loan packing—explicitly banning financed single-premium credit life/disability insurance and mandatory pre-dispute arbitration clauses in residential mortgages and HELOCs. Ethical MLOs strictly refuse blank-document signatures, never omit known off-credit liabilities (such as private child support) from the URLA, pause and escalate suspected elder financial exploitation, disclose lawful dual-role relationships upfront in writing (AfBA/RESPA/LO Comp), and decline tax-deductibility or legal title-vesting advice—referring those questions cleanly to a CPA or real estate attorney.',
        examples: [
          'For a client seeking a 30-year fixed loan, the MLO documents all three Safe Harbor quotes (lowest rate, lowest rate without risky features, lowest total points/origination) to prove zero steering.',
          'When a client asks whether to hold title as Joint Tenants to avoid probate and deduct discount points on Schedule A, the MLO declines legal/tax advice and refers them to an attorney and CPA.',
          'Spotting a pushy contractor pressuring a confused senior into an $80,000 upfront cash-out repair loan, the MLO pauses processing and escalates for elder financial exploitation review.',
        ],
        nonExamples: [
          'Asking a busy buyer to sign blank URLA and Closing Disclosure pages today so the processor can type in the numbers tomorrow.',
          'Leaving a borrower known $450/month private child-support obligation off the URLA because it does not appear on Equifax, Experian, or TransUnion.',
        ],
        misconception: 'Test-takers sometimes think presenting ANY three loans satisfies the Anti-Steering Safe Harbor; the three loans MUST specifically be (1) lowest rate, (2) lowest rate without risky features, and (3) lowest total points & origination fees.',
        dataRows: [
          ['Anti-Steering 3', '1) Lowest rate · 2) Lowest rate w/o risky features · 3) Lowest total points + origination', 'Presenting 3 arbitrary lenders without lowest-fee and clean-feature options'],
          ['Predatory Bans', 'NO flipping (NTB) · NO equity stripping · NO financed single-premium credit life · NO mandatory arb', 'Assuming financed single-premium credit life is allowed if disclosed'],
          ['Scope & Integrity', 'NO blank signatures · Report ALL known debts · Pause elder exploitation · Refer tax/legal to CPA/JD', 'Advising clients on estate title vesting or guaranteeing IRS deductions'],
        ],
        retrieval: [
          'Name the exact three loan options required for the Regulation Z Anti-Steering Safe Harbor.',
          'Differentiate loan flipping, equity stripping, and loan packing, and explain two Dodd-Frank product bans (credit insurance and arbitration).',
        ],
        transfer: 'Lead every ethics scenario with consumer protection: 3 Safe Harbor quotes, zero blank forms, zero omitted debts, zero financed credit life or forced arbitration, and refer tax/legal questions to CPA/attorney.',
        check: {
          prompt: 'Which predatory practice involves repeatedly refinancing a homeowner solely to collect fresh closing fees without delivering a Net Tangible Benefit?',
          choices: [
            'Loan flipping (churning)',
            'Collateral subordination agreement',
            'Rate-lock float-down option',
            'Secondary market securitization',
          ],
          answerIndex: 0,
          rationale: 'Loan flipping (churning) strips homeowner equity through repeated unnecessary refinances designed to generate origination fees rather than providing a genuine net tangible benefit.',
        },
      },
      {
        heading: 'Mortgage Fraud Schemes: Straw Buyers, Occupancy/Income/Appraisal Fraud, Air Loans & Property Flipping',
        keyTerms: ['Fraud for Housing vs Profit', 'straw buyer & occupancy fraud', 'air loan & silent second', 'dual contracting & chunking', '18 USC 1014 $1M / 30 years'],
        content: 'Mortgage fraud is a severe federal felony under 18 USC 1014 and 18 USC 1344 carrying penalties up to $1,000,000 in fines and up to 30 years in federal prison per count—enforced rigorously across both "Fraud for Housing" (a consumer falsifying income, assets, or occupancy just to buy/keep a home) and "Fraud for Profit" (colluding industry insiders siphoning loan proceeds). MLOs must instantly recognize every major scheme and red flag: Straw Buyer Fraud uses a creditworthy stand-in applying for an undisclosed true buyer; Occupancy Fraud misstates an investment property as a lower-rate, lower-down-payment primary residence (signaled by implausible 90-mile work commutes or keeping a superior primary home); Air Loans fabricate a completely nonexistent property, borrower, and sham phone bank to steal wired proceeds; Silent Seconds conceal undisclosed seller/third-party down-payment side loans off the Closing Disclosure; Dual Contracting (contract kiting) submits an inflated contract to the lender while a secret lower contract rebates cash back to the buyer; Chunking (shotgunning) applies simultaneously to multiple lenders for several properties before loans hit credit reports; Illegal Property Flipping pairs rapid resale with collusive inflated appraisals (cherry-picking distant luxury comparables—whereas lawful flipping adds real renovation value); Short-Sale Flopping suppresses bona fide higher offers to cheat a servicer and immediately resell higher; Foreclosure Rescue Scams charge illegal upfront fees (MARS / Reg O violation) or steal deeds via fake leasebacks; Affinity Fraud exploits community trust for builder bailouts; Synthetic Identity Fraud grafts a real SSN onto a fake persona; and Equity/Rent Skimming pockets tenant rents while deliberately defaulting.',
        examples: [
          'A buyer applying for 3.5%-down FHA owner-occupied financing works 95 miles away and retains a larger home near work—classic Occupancy Fraud red flags.',
          'Submitting a $420,000 purchase contract to the lender alongside a secret $380,000 side agreement rebating $40,000 to the buyer is Dual Contracting fraud.',
          'An appraisal skipping 12 recent neighborhood sales to cite distant gated-community luxury comps flags Appraisal Inflation Fraud.',
        ],
        nonExamples: [
          'Assuming "Fraud for Housing" is a minor civil offense because the buyer genuinely intends to live in the house and pay the mortgage (still a federal felony under 18 USC 1014!).',
          'Treating every investor renovation and resale within 6 months as illegal property flipping (lawful flipping reflects honest repairs and independent fair market value).',
        ],
        misconception: 'Test-takers frequently confuse Straw Buyers (one stand-in for a hidden buyer) with Air Loans (no real property or borrower exists at all), or confuse Chunking (multiple simultaneous loans across lenders) with Dual Contracting (two conflicting sales contracts on one property).',
        dataRows: [
          ['Buyer/Title Schemes', 'Straw Buyer (stand-in) · Occupancy (fake primary) · Silent 2nd (hidden down loan) · Synthetic ID', 'Thinking Fraud for Housing is exempt from 18 USC 1014 criminal prosecution'],
          ['Insider/Profit Schemes', 'Air Loan (fake property) · Dual Contract (2 prices) · Chunking (multi-lender rush) · Short-Sale Flop', 'Confusing Air Loans (nonexistent home) with Straw Buyers (real home)'],
          ['Penalties & Flipping', '18 USC 1014 = Up to $1M fine & 30 yrs prison · Illegal flip = fake appraisal (legal = true value)', 'Calling every 90-day renovation resale illegal regardless of true value'],
        ],
        retrieval: [
          'Distinguish Straw Buyer, Air Loan, Silent Second, Dual Contracting, Chunking, and Short-Sale Flopping in one crisp phrase each.',
          'State the maximum criminal fine and prison exposure under 18 USC 1014 and explain why Fraud for Housing is still a federal felony.',
        ],
        transfer: 'Spot the exact fingerprint of every fraud scheme: Fake person/home = Air Loan; Stand-in = Straw Buyer; Hidden side note = Silent Second; Two prices = Dual Contracting; Simultaneous lenders = Chunking; Fake value flip = Illegal Flipping.',
        check: {
          prompt: 'Which mortgage fraud scheme involves submitting an inflated purchase contract to the lender while maintaining a secret lower-priced contract between buyer and seller?',
          choices: [
            'Dual contracting',
            'Short-sale flopping scheme',
            'Chunking multi-lender rush',
            'Equity rent-skimming default',
          ],
          answerIndex: 0,
          rationale: 'Dual contracting (contract kiting) uses two conflicting purchase agreements—one inflated for the lender and one lower between buyer and seller—to disguise cash back or fake equity.',
        },
      },
      {
        heading: 'Record Retention, Advertising Trigger Terms & Cybersecurity / Information Safeguards',
        keyTerms: ['TILA 1026.24 trigger terms & APR', 'retention 24mo 25mo 3yr 5yr', 'MAP Reg N no fake fixed headline', 'CAN-SPAM 10bd & DNC 5yr internal', 'GLBA Safeguards MFA 30d FTC breach & BEC'],
        content: 'Compliance continues after origination through disciplined advertising, record archiving, and cybersecurity safeguards. Under TILA Regulation Z Section 1026.24, mentioning ANY "trigger term" (specific down payment like "5% down," payment period like "30-year," number of payments, dollar payment like "$1,850/mo," or finance charge dollar amount) requires clearly disclosing (1) down payment amount/percentage, (2) repayment terms, and (3) APR; stating ONLY the APR alone (e.g., "6.125% APR") or non-numeric phrases ("No down payment," "Easy terms") does NOT trigger extra disclosures. Whenever an ad quotes a simple interest rate, the APR MUST appear with EQUAL or GREATER prominence; under the MAP Rule (Regulation N), fine print never cures a false "FIXED" headline on an ARM, and all print/social/video ads must show Equal Housing logos and company/MLO NMLS Unique IDs. Commercial emails must follow CAN-SPAM (truthful headers, physical address, opt-out honored within 10 business days), while internal Do-Not-Call requests override 18-month/3-month EBR windows immediately for 5 years. Master exact federal retention clocks: MAP Rule ads = 24 months (2 yrs); ECOA/Reg B = 25 months; TILA Loan Estimates, LO Compensation, ATR/QM, and HMDA LAR = 3 years; TRID Closing Disclosures, RESPA AfBA, and BSA SARs = 5 years. Under the amended FTC GLBA Safeguards Rule, mortgage companies must enforce MFA, encrypt NPI in transit and at rest, avoid public unencrypted Wi-Fi (use company VPN + privacy screen), train buyers against Business Email Compromise (BEC) wire fraud (ALWAYS verify wire changes verbally via a known trusted phone number!), and report breaches exposing unencrypted data of >=500 consumers to the FTC within 30 days.',
        examples: [
          'A social media video advertising "5.99% rate and $1,790/month!" violates Reg Z, MAP Rule, and SAFE Act unless it prominently displays APR, down payment, repayment terms, Equal Housing, and NMLS IDs.',
          'A compliance archive holds MAP flyers 24 months, ECOA denials 25 months, Loan Estimates/LO Comp/HMDA 3 years, and Closing Disclosures/SARs 5 years.',
          'When a buyer receives an urgent email changing closing wire routing numbers, the MLO instructs them to stop and call the title company using a previously verified independent phone number.',
        ],
        nonExamples: [
          'Treating "6.125% APR — Call Today!" as a trigger term violation (stating APR alone without other numbers is NOT a trigger term!).',
          'Replying directly to a suspicious wire-change email or calling the phone number printed inside that email to verify bank routing details.',
        ],
        misconception: 'Candidates routinely misremember federal retention timelines or assume "APR alone" is a TILA trigger term; remember APR ALONE is safe, simple rate requires equally prominent APR, and memorize the ascending retention ladder: 24 mo (MAP) -> 25 mo (ECOA) -> 3 yrs (LE/LO Comp/ATR/HMDA) -> 5 yrs (CD/AfBA/SAR).',
        dataRows: [
          ['TILA & MAP Ads', 'Triggers = Down%, Term, #Pay, $Pay, $FC -> Disclose Down + Terms + APR · Simple Rate = Equal APR', 'Thinking "6.125% APR" alone triggers terms or footnotes cure false "Fixed"'],
          ['Retention Ladder', '24 mo MAP · 25 mo ECOA · 3 yrs LE/LO Comp/ATR/HMDA · 5 yrs CD/AfBA/SAR', 'Swapping 25-month ECOA with 24-month MAP or 3-yr LE with 5-yr CD'],
          ['Cyber & BEC Wire', 'GLBA Safeguards = MFA + Encryption + VPN + 30d FTC breach (>=500) · BEC = Verify via trusted phone', 'Wiring funds from emailed changes or emailing unencrypted SSNs on café Wi-Fi'],
        ],
        retrieval: [
          'Recite the complete ascending federal mortgage record retention ladder from 24 months up to 5 years.',
          'Distinguish three phrases that DO trigger TILA disclosures from two phrases that do NOT, and describe the anti-BEC wire verification rule.',
        ],
        transfer: 'Keep the final compliance checklist sharp: Retention = 24mo/25mo/3yr/5yr, Ads = Triggers -> Down+Terms+APR (equal prominence + NMLS ID), CAN-SPAM = 10bd, FTC Breach = 30d (>=500), BEC Wire = verify via trusted phone.',
        check: {
          prompt: 'How long must a mortgage creditor retain Closing Disclosures under TRID Regulation Z recordkeeping requirements?',
          choices: [
            '5 years',
            '3 years Loan Estimate period',
            '25 months ECOA notice period',
            '24 months MAP advertising period',
          ],
          answerIndex: 0,
          rationale: 'Regulation Z requires creditors to retain Closing Disclosures for 5 years after consummation (versus 3 years for Loan Estimates, LO Compensation, and ATR/QM files).',
        },
      },
    ],
  },
];

function buildNmlsSafeMloDiagrams() {
  return [
    {
      id: 'mlo-diag-01-federal-laws-trid',
      title: 'TRID Disclosure Timeline, Tolerance Buckets & Federal Compliance Matrix',
      chapterId: 'mlo-ch-01',
      unitId: 'mlo-d1-federal-mortgage-laws',
      caption: 'Visual reference mapping the 6-item TRID application trigger, 3/7/3 LE-to-CD clocks, 0%/10%/Unlimited tolerances, and core TILA/RESPA/ECOA/BSA numbers.',
      altText: 'Diagram summarizing the six TRID application items (ALIENS), three-business-day Loan Estimate, seven-business-day waiting period, three-business-day Closing Disclosure, 0 percent, 10 percent cumulative, and unlimited fee tolerance buckets, plus TILA APR tolerances, RESPA 2-month escrow cushion, ECOA 30-day action notice, and BSA $5,000 SAR threshold.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="TRID Timeline, Tolerances and Federal Mortgage Laws"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">TRID Timelines, Tolerance Buckets &amp; Federal Mortgage Laws</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">TRID Clocks &amp; Tolerance Buckets</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">6 Items (ALIENS) -&gt; 3 bd LE -&gt; 7 bd Wait -&gt; 3 bd CD</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">0% Bucket: Lender/Affil, Non-Shop, Transfer Taxes</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">10% Bucket: Recording + On-List Shoppable Providers</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Unlimited: Prepaids, Escrow, Off-List Providers</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">3 CD Resets: APR &gt; Tol · Product Change · Prepay Added</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Cure Tolerance Errors Within 60 Calendar Days</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">TILA, RESPA, ECOA, HMDA &amp; BSA</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">TILA APR: 0.125% Reg / 0.250% Irreg · 3d Refi Rescind</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HOEPA &gt;6.5%/5% (Counsel) · HPML &gt;1.5% (5-yr Escrow)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RESPA: Sec 8 $10k/1yr · AfBA &gt;1% · Cushion 1/6 (2 mo)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ECOA: 30d Action / 3bd Appraisal · HMDA: March 1 LAR</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">BSA SAR &gt;=$5,000 (30d, 5yr, NO Tip-Off) · FCRA 7/10 yr</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">E-SIGN Affirmative Consent · MAP Ads 24 mo</text></svg>',
    },
    {
      id: 'mlo-diag-02-loan-programs-arm-hpa',
      title: 'Loan Programs (Conv/FHA/VA/USDA), ARM Caps & HPA PMI Matrix',
      chapterId: 'mlo-ch-02',
      unitId: 'mlo-d2-general-mortgage-knowledge',
      caption: 'Visual product guide contrasting Conventional, FHA, VA, and USDA parameters alongside ARM Fully Indexed Rate caps, amortization splits, and HPA 80%/78% PMI rules.',
      altText: 'Diagram comparing Conventional (28/36 DTI, 3/6/9/2% IPC), FHA (3.5% down, 1.75% UFMIP, 31/43, 6% IPC), VA (0% down, COE, 41% plus Residual Income, 4% concessions), and USDA (0% down, rural, 29/41), plus ARM Index plus Margin and Initial/Periodic/Lifetime caps, discount points, and HPA 80 percent request and 78 percent automatic PMI cancellation.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Mortgage Loan Programs, ARM Caps and HPA PMI Rules"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Loan Programs, ARM Rate Caps &amp; HPA PMI Standards</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Conventional vs. FHA, VA &amp; USDA</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Conv: 3–20% Dn · DU/LPA · 28/36 · IPC 3/6/9% (Inv 2%)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">FHA: 3.5% (&gt;=580) · 1.75% UFMIP · 31/43 · 6% IPC</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">VA: 0% Dn · COE · No PMI · 41%+Residual · 4% Concess</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">USDA: 0% Dn · Rural &lt;=115% AMI · 1% Fee · 29/41</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="bold" fill="#854d0e">Ginnie Mae = Govt MBS (Full U.S. Faith &amp; Credit)</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">FHA/VA/USDA Purchase = Primary Residence Only</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">ARMs, Points, HPA PMI &amp; Priority</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">ARM FIR = Index + Margin · Caps = Init / Per / Life</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ARM Notices: CHARM &lt;=3bd · 1st 210–240d · Next 60–120d</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1 Pt = 1% Loan · Breakeven = Cost / Monthly Savings</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HPA PMI (Conv): 80% Req · 78% Auto · Mo 180 Midpoint</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">HECM Reverse: Age &gt;=62 · Counseling · Non-Recourse</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Property Taxes = Super-Priority · Subordination = 2nd</text></svg>',
    },
    {
      id: 'mlo-diag-03-underwriting-appraisal-closing',
      title: 'Underwriting Ratios, Appraisal Approaches & Settlement Math Matrix',
      chapterId: 'mlo-ch-03',
      unitId: 'mlo-d3-origination-underwriting',
      caption: 'Visual origination cheat sheet covering URLA/FICO scoring, income formulas, DTI/LTV/CLTV/HCLTV, appraisal CBS/CIA adjustments, ATR/QM, and closing prorations.',
      altText: 'Diagram detailing tri-merge lower middle FICO selection, biweekly and hourly income formulas, 75 percent rental income, front-end and back-end DTI, LTV, CLTV, and HCLTV using lesser of purchase price or appraisal, Sales Comparison CBS/CIA, Cost Approach, Income GRM, General QM 3 percent points cap, per-diem interest divided by 365, and arrears versus prepaid tax prorations.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Underwriting Ratios, Appraisal and Closing Math"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Underwriting Math, Appraisal Approaches &amp; Settlement Rules</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Income, DTI &amp; LTV/CLTV/HCLTV</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Biweekly = x26/12 · Hourly = x40x52/12 · Rent = 75%</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Declining Income = Lower Year · Non-Taxable = +25%</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Front = PITIA/Gross · Back = (PITIA+Debts)/Gross</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Purchase LTV = Lesser of Price or Appraisal</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">CLTV = 1st + Drawn 2nd · HCLTV = 1st + Full HELOC</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Joint FICO = Lower Middle · Always Include Auto Leases</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Appraisal, ATR/QM &amp; Closing Math</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sales Comp: CBS / CIA (NEVER Adjust Subject!)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cost = New - Depr + Land · Income = Rent x GRM</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ATR = 8 Factors · QM = &lt;=3% Fees, &lt;1.5% Safe Harbor</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">Per-Diem = (Loan x Rate) / 365 x Remaining Days</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Arrears Tax = Dr Seller / Cr Buyer · Prepaid = Reversed</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Cash to Close = Down + Costs - EMD - Seller Credits</text></svg>',
    },
    {
      id: 'mlo-diag-04-safe-act-ethics-fraud',
      title: 'SAFE Act Licensing, Anti-Steering, Fraud Red Flags & Retention Ladder',
      chapterId: 'mlo-ch-04',
      unitId: 'mlo-d4-ethics-safe-act-uniform',
      caption: 'Visual Uniform State Content & Ethics blueprint unifying 20-hr PE/8-hr CE, Temporary Authority, Anti-Steering Safe Harbor, fraud schemes, and retention/cybersecurity rules.',
      altText: 'Diagram summarizing SAFE Act 20-hour pre-licensing, 8-hour annual CE, 75 percent exam pass score, 30/30/180 retake waits, 120-day Temporary Authority, $25,000 state penalty, Anti-Steering three options, 18 USC 1014 $1M and 30-year fraud penalties, and the 24-month, 25-month, 3-year, and 5-year federal record retention ladder plus GLBA Safeguards MFA and BEC wire verification.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="SAFE Act Licensing, Ethics, Fraud and Record Retention"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">SAFE Act Licensing, Fraud Prevention &amp; Compliance Ladder</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">SAFE Act, NMLS &amp; State Authority</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PE 20h (3-3-2-12) · CE 8h (3-2-2-1) · Renew Nov 1–Dec 31</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Test &gt;=75% · Fail Waits: 30d / 30d / 180d · 5-Yr Lapse</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Felony: NO &lt;=7 yrs · NO Lifetime Fraud/Dishonesty</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Temporary Authority: Max 120d (1yr Bank / 30d State)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">State Fine &lt;=$25k/violation · Quarterly MCR · Surety Bond</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">MU1 Co · MU2 Control · MU3 Branch · MU4 MLO</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Ethics, Fraud, Ads &amp; Retention</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">18 USC 1014 Fraud: Up to $1,000,000 &amp; 30 Years Prison</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Schemes: Straw · Air Loan · Silent 2nd · Dual Contract</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Anti-Steering: Low Rate / Low Clean Rate / Low Points</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Retain: 24m MAP · 25m ECOA · 3y LE/HMDA · 5y CD/SAR</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Triggers -&gt; Down + Terms + APR · Simple Rate = Equal APR</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Safeguards: MFA + 30d Breach · BEC Wire = Verify by Phone</text></svg>',
    },
  ];
}

module.exports = { NMLS_SAFE_MLO_CHAPTER_SPECS, buildNmlsSafeMloDiagrams };
