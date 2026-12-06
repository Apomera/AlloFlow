'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for State Insurance Producer (Life, Health, P&C).

const INSURANCE_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Insurance Principles, Risk Management, Contract Law & Regulation',
    summary: 'Master STARR risk management, Law of Large Numbers, contract essentials, insurer structures, agency authority, NAIC unfair trade practices, and federal insurance regulation.',
    sections: [
      {
        heading: 'Risk Management (STARR), Law of Large Numbers, Pure vs. Speculative Risk & Hazards',
        keyTerms: ['STARR risk methods', 'Law of Large Numbers', 'pure vs speculative risk', 'peril vs hazard', 'moral vs morale hazard'],
        content: 'Insurance exists to manage financial uncertainty by transferring Pure Risk—situations involving ONLY the chance of loss or no change (fire, death, disability)—unlike Speculative Risk (gambling, stock investing), which offers a possibility of gain and is uninsurable. The Law of Large Numbers allows actuaries to predict aggregate losses accurately as the pool of homogeneous exposure units expands. Producers organize risk handling with the STARR framework: Sharing (pooling losses among members), Transfer (buying an insurance contract), Avoidance (eliminating the activity altogether), Retention (self-insuring via deductibles), and Reduction (sprinklers, alarms, safety training). Distinguish a Peril (the immediate cause of loss, such as fire or windstorm) from a Hazard (a condition increasing loss probability or severity): Physical hazards are tangible defects (icy steps, frayed wiring); Moral hazards involve intentional dishonesty or fraud (arson for profit); Morale hazards reflect carelessness or indifference caused by having coverage (leaving doors unlocked).',
        examples: [
          'Choosing a $2,500 deductible on a commercial building policy illustrates partial Risk Retention paired with Risk Transfer above the deductible.',
          'Installing monitored fire sprinklers illustrates Risk Reduction, whereas refusing to operate a delivery fleet illustrates Risk Avoidance.',
          'Faking a slip-and-fall claim is a Moral hazard; texting while driving because auto insurance will pay is a Morale hazard.',
        ],
        nonExamples: [
          'Attempting to buy a standard insurance policy to protect against a decline in a cryptocurrency investment (Speculative risk is uninsurable).',
          'Labeling a house fire itself as a physical hazard rather than the Peril that caused the loss.',
        ],
        misconception: 'Candidates routinely swap Moral hazard (dishonesty/fraud) with Morale hazard (carelessness/indifference), or confuse Peril (the cause of loss) with Hazard (the condition increasing loss frequency or severity).',
        dataRows: [
          ['Pure vs. Speculative', 'Pure = loss or no loss (insurable); Speculative = loss or gain (uninsurable)', 'Assuming stock market losses qualify for standard property insurance'],
          ['STARR Risk Methods', 'Sharing, Transfer, Avoidance, Retention (deductibles), Reduction (loss control)', 'Calling a higher deductible Risk Avoidance instead of Risk Retention'],
          ['Hazard Categories', 'Physical (tangible), Moral (fraud/dishonesty), Morale (carelessness/apathy)', 'Mixing up intentional Moral fraud with careless Morale behavior'],
        ],
        retrieval: [
          'Why does the Law of Large Numbers allow insurers to price policies reliably across thousands of policyholders?',
          'How do Physical, Moral, and Morale hazards differ in an underwriting evaluation?',
        ],
        transfer: 'Anchor Pure = insurable, Peril = cause, Hazard = condition (Moral = lying, Morale = lazy), and STARR = Sharing, Transfer, Avoidance, Retention, Reduction.',
        check: {
          prompt: 'A driver leaves keys inside an unlocked car parked overnight in an unlit alley because comprehensive coverage will pay for theft. Which hazard category does this indifference illustrate?',
          choices: [
            'Morale hazard',
            'Physical structural hazard',
            'Deliberate legal peril',
            'Speculative market exposure',
          ],
          answerIndex: 0,
          rationale: 'Morale hazard describes carelessness or indifference to loss simply because insurance exists, whereas Moral hazard involves intentional dishonesty or fraud.',
        },
      },
      {
        heading: 'Insurable Interest, Contract Elements, Aleatory/Adhesion Features, Warranties & Estoppel',
        keyTerms: ['insurable interest timing', 'four contract elements', 'aleatory and adhesion', 'unilateral utmost good faith', 'representations warranties estoppel'],
        content: 'Every enforceable insurance contract requires four legal elements: Agreement (Offer and Acceptance), Consideration (applicant’s truthful statements plus initial premium; insurer’s promise to pay), Competent Parties (legal age, sane, sober), and Legal Purpose (not contrary to public policy). Insurable Interest prevents wagering: in Life insurance it must exist at APPLICATION (inception) only, whereas in Property & Casualty it must exist at the TIME OF LOSS (and typically at inception). Insurance policies carry distinctive legal traits: Aleatory (unequal dollar exchange—small premium for a large claim payout), Contract of Adhesion (drafted solely by the insurer on a take-it-or-leave-it basis, so courts resolve ambiguities in favor of the insured under Reasonable Expectations), Unilateral (only the insurer makes a legally enforceable promise to pay), Conditional (both sides must meet policy conditions), and Utmost Good Faith. Applicant statements are Representations (believed true to the best of knowledge; material misrepresentation can void coverage) rather than Warranties (strictly guaranteed truth). Waiver is the voluntary relinquishment of a known right; Estoppel stops an insurer from reasserting a right it previously waived.',
        examples: [
          'A divorced ex-spouse who owned and paid premiums on a life policy taken out during marriage still collects the death benefit because life insurable interest is required at application, not at death.',
          'When a homeowner sells a house without transferring the fire policy and a storm strikes a week later, the seller collects nothing because P&C insurable interest is required at the time of loss.',
          'An insurer that knowingly accepts late renewal premiums for years may be barred by Estoppel from abruptly denying a claim over an identical late payment.',
        ],
        nonExamples: [
          'Treating an insurance application’s health questions as strict Warranties where an innocent clerical error automatically voids the contract.',
          'Claiming an insurer can sue a policyholder for failing to pay renewal premiums (insurance is Unilateral—lapse ends coverage rather than creating debt).',
        ],
        misconception: 'Test-takers frequently reverse the Insurable Interest timing rule: Life insurance requires insurable interest at application/policy inception (not death), while Property & Casualty requires insurable interest at the time of loss.',
        dataRows: [
          ['Insurable Interest', 'Life: at Application/Inception | P&C: at Time of Loss', 'Requiring insurable interest at death on a valid life contract'],
          ['Contract Features', 'Aleatory (unequal values), Adhesion (ambiguity -> insured), Unilateral', 'Thinking both parties make legally enforceable promises'],
          ['Waiver & Estoppel', 'Waiver = giving up a known right; Estoppel = barred from reclaiming it', 'Confusing Concealment (hiding material facts) with Waiver'],
        ],
        retrieval: [
          'Who receives the benefit of the doubt when ambiguous wording appears inside a Contract of Adhesion?',
          'How does a Representation on an insurance application differ legally from a Warranty?',
        ],
        transfer: 'Pair Adhesion -> ambiguities favor insured, Aleatory -> unequal exchange, Unilateral -> insurer promises, Life -> inception interest, P&C -> loss-time interest.',
        check: {
          prompt: 'Because an insurance policy is drafted entirely by the carrier on a take-it-or-leave-it basis, how do courts interpret genuinely ambiguous policy language?',
          choices: [
            'In favor of the insured',
            'Strictly in favor of the underwriter',
            'Equally split between both sides',
            'Voiding the entire written policy',
          ],
          answerIndex: 0,
          rationale: 'Under the doctrine of Contract of Adhesion, any genuine ambiguity in insurer-drafted wording is construed strictly against the drafter and in favor of the policyholder.',
        },
      },
      {
        heading: 'Insurer Classifications, Distribution Channels, Reinsurance & Surplus Lines',
        keyTerms: ['stock vs mutual insurer', 'fraternal reciprocal Lloyds', 'domestic foreign alien', 'admitted vs surplus lines', 'facultative vs treaty reinsurance'],
        content: 'Insurers are classified by ownership, domicile, licensing status, and distribution. Stock insurers are owned by stockholders and typically issue nonparticipating policies paying taxable stockholder dividends. Mutual insurers are owned by policyholders and issue participating policies paying non-taxable policy dividends (treated as a return of excess premium—never guaranteed!). Fraternal Benefit Societies are nonprofit lodge-based groups offering insurance to members; Reciprocal insurers are unincorporated subscriber exchanges managed by an Attorney-in-Fact; Lloyd’s Associations are syndicates of individual underwriting members (not an insurance company itself). By domicile: a Domestic insurer is chartered in this state; a Foreign insurer is chartered in another U.S. state; an Alien insurer is chartered in another country. Admitted (Authorized) insurers hold a state Certificate of Authority and participate in state guaranty associations. Non-Admitted (Surplus Lines) carriers cover hard-to-place specialty risks through licensed Surplus Lines brokers after diligent search of admitted carriers, with NO guaranty fund backing. Reinsurance shifts portions of catastrophic risk from a Ceding (primary) insurer to a Reinsurer via Facultative (case-by-case) or Treaty (automatic portfolio) agreements.',
        examples: [
          'An insurer incorporated in Ohio selling policies in Texas is Domestic in Ohio and Foreign in Texas, whereas a carrier incorporated in Bermuda selling in Texas is Alien.',
          'A mutual life insurer’s annual policy dividend is a tax-free return of overcharged premium, though interest earned if left on deposit is taxable.',
          'A coastal nightclub rejected by three admitted property insurers may be placed with an eligible non-admitted Surplus Lines insurer through a licensed surplus lines broker.',
        ],
        nonExamples: [
          'Calling a Canadian insurer operating in Florida a "Foreign" insurer (carriers domiciled outside the United States are Alien insurers).',
          'Promising a mutual policyholder that future annual policy dividends are contractually guaranteed.',
        ],
        misconception: 'Many candidates mistakenly believe "Foreign" means outside the United States; in U.S. insurance law, Foreign means another U.S. state, while Alien means a foreign country.',
        dataRows: [
          ['Ownership Types', 'Stock (stockholders, nonpar) vs. Mutual (policyholders, par dividends)', 'Assuming mutual policy dividends are taxable or guaranteed'],
          ['Domicile Rules', 'Domestic (home state), Foreign (other U.S. state), Alien (other nation)', 'Labeling a London-based carrier a Foreign insurer instead of Alien'],
          ['Reinsurance Types', 'Facultative (individual risk review) vs. Treaty (automatic block transfer)', 'Thinking the policyholder files claims directly with the reinsurer'],
        ],
        retrieval: [
          'What distinguishes a Foreign insurer from an Alien insurer in state insurance regulation?',
          'Why does a Surplus Lines placement require a diligent search of admitted carriers first?',
        ],
        transfer: 'Map Stock -> stockholders, Mutual -> policyholders (tax-free return of premium), Domestic/Foreign/Alien -> state/other-state/other-country, and Facultative = one-off vs. Treaty = automatic.',
        check: {
          prompt: 'An insurance company incorporated in Illinois holds a Certificate of Authority to transact business in Georgia. How does Georgia classify this carrier by domicile?',
          choices: [
            'Foreign insurer',
            'Alien chartered carrier',
            'Domestic resident company',
            'Non-admitted surplus market',
          ],
          answerIndex: 0,
          rationale: 'In U.S. insurance regulation, an insurer chartered in another U.S. state is classified as a Foreign insurer, whereas an insurer chartered outside the United States is Alien.',
        },
      },
      {
        heading: 'Producer Licensing, Fiduciary Responsibilities & Law of Agency Authority',
        keyTerms: ['producer fiduciary duty', 'commingling prohibition', 'express implied apparent authority', 'agent vs broker', 'insurer appointment'],
        content: 'Under the NAIC Producer Licensing Model Act, an individual selling, soliciting, or negotiating insurance must hold an active state Producer License for the relevant line of authority (Life, Accident & Health, Property, Casualty, Personal Lines) and an Insurer Appointment to act as a carrier’s agent. Nonresident licenses are granted reciprocally when a producer is in good standing in their home state. Producers act in a Fiduciary capacity when handling client premiums: premiums must be deposited promptly into a separate Premium Trust Account and NEVER commingled with personal or operating funds (converting client premiums is theft/embezzlement). Under the Law of Agency, a producer represents the INSURER (whereas a broker generally represents the applicant), exercising three types of authority: Express Authority (explicitly written in the agency contract), Implied Authority (unwritten routine actions necessary to carry out express duties, like collecting initial premiums and issuing receipts), and Apparent Authority (power the public reasonably assumes the producer possesses because of insurer-supplied signs, stationery, or past acceptance—which legally binds the insurer!).',
        examples: [
          'Express authority: written contract permission to solicit homeowners applications and issue 30-day binders up to $500,000.',
          'Implied authority: using reasonable business practices like scheduling a roof inspection or accepting a first premium check even if not spelled out line-by-line.',
          'Apparent authority: an insurer fails to retrieve official blank binder forms from a terminated agent, who writes a policy for an innocent customer—the insurer is bound!',
        ],
        nonExamples: [
          'Depositing client renewal checks into the agency’s payroll checking account for three days before wiring funds to the carrier (illegal Commingling).',
          'Splitting a life insurance commission with an unlicensed cousin who referred a prospective client (illegal commission sharing).',
        ],
        misconception: 'Examinees often confuse Implied authority (actual unwritten authority needed to perform express tasks) with Apparent authority (appearance created by the insurer’s conduct or neglect that misleads third parties).',
        dataRows: [
          ['Express Authority', 'Written directly inside the signed producer-insurer agency agreement', 'Assuming verbal office customs equal Express authority'],
          ['Implied Authority', 'Unwritten ordinary actions reasonably required to execute express duties', 'Believing Implied authority lets an agent waive written exclusions'],
          ['Apparent Authority', 'Reasonable third-party belief caused by insurer’s symbols or inaction', 'Thinking an insurer escapes liability after leaving forms with a fired agent'],
        ],
        retrieval: [
          'Why is depositing client premium checks into a personal business operating account a serious fiduciary violation?',
          'How can a terminated producer still bind a former insurer under Apparent Authority?',
        ],
        transfer: 'Remember Express = written contract, Implied = unwritten necessity, Apparent = public appearance created by insurer; Fiduciary = separate trust account, zero commingling.',
        check: {
          prompt: 'After terminating an agent, a carrier neglects to collect its official letterhead and blank binder receipts, and the former agent binds auto coverage for an unaware applicant. Which authority makes the carrier liable?',
          choices: [
            'Apparent agency power',
            'Written express authority',
            'Statutory implied consent',
            'Fiduciary trust discretion',
          ],
          answerIndex: 0,
          rationale: 'Apparent authority binds an insurer when its own actions or failure to retrieve official materials lead an innocent third party to reasonably believe the individual still represents the carrier.',
        },
      },
      {
        heading: 'NAIC Unfair Trade Practices, Federal Statutes & State Guaranty Associations',
        keyTerms: ['twisting vs churning', 'rebating and defamation', 'McCarran-Ferguson Act', 'FCRA and GLBA privacy', '18 USC 1033 guaranty fund'],
        content: 'State Departments of Insurance enforce the NAIC Unfair Trade Practices Act to protect consumers. Memorize high-frequency violations: Misrepresentation (false statements about policy terms/dividends), False Advertising, Defamation (maliciously criticizing another insurer’s financial soundness), Boycott/Coercion/Intimidation (restraining trade, e.g., forcing a borrower to buy insurance from a specific agency), Unfair Discrimination (charging different rates to individuals of the same actuarial class), Rebating (offering cash kickbacks, gifts, or premium splits not stated in the policy to induce purchase—illegal in nearly all states), Twisting (using misrepresentation to induce replacing a policy with a DIFFERENT insurer), and Churning (replacing a policy within the SAME insurer purely to generate extra commissions). Key Federal Laws: McCarran-Ferguson Act (1945) affirms primary state regulation unless federal law specifically applies; Fair Credit Reporting Act (FCRA) requires applicant notice/consent before consumer or investigative credit reports and adverse-action disclosure; Gramm-Leach-Bliley Act (GLBA) mandates initial and annual financial privacy notices and opt-out rights for nonaffiliated third-party sharing; 18 U.S.C. §1033 makes insurance fraud and embezzlement federal felonies (prohibiting individuals with dishonesty felonies from working in insurance without written Commissioner consent). State Guaranty Associations protect policyholders of insolvent ADMITTED insurers up to statutory limits—producers are strictly PROHIBITED from advertising guaranty fund protection to induce sales!',
        examples: [
          'Telling a prospect that a competitor insurer is "going bankrupt next month" without proof is Defamation.',
          'Misleading a client to surrender an existing ABC Life policy to buy an XYZ Life policy is Twisting; replacing an ABC Life policy with another ABC Life policy for commission is Churning.',
          'Under FCRA, if an auto insurer raises an applicant’s rate due to a credit-based insurance score, it must send an Adverse Action Notice naming the reporting bureau.',
        ],
        nonExamples: [
          'Telling a nervous annuity buyer "Don’t worry, the State Guaranty Association backs your entire contract" during a sales pitch (strictly illegal!).',
          'Charging higher life premiums to a 60-year-old smoker than a 25-year-old nonsmoker (actuarially fair risk classification, NOT unfair discrimination!).',
        ],
        misconception: 'Test-takers regularly confuse Twisting (external replacement across different insurers via misrepresentation) with Churning (internal replacement inside the same insurer to harvest commissions), and forget that advertising State Guaranty Association protection is illegal.',
        dataRows: [
          ['Twisting vs. Churning', 'Twisting = misleading switch to NEW carrier; Churning = SAME carrier', 'Treating any legitimate, fully disclosed replacement as Twisting'],
          ['Federal Statutes', 'McCarran-Ferguson (states lead), FCRA (credit reports), GLBA (privacy), §1033', 'Believing federal SEC rules completely preempt state insurance codes'],
          ['Guaranty Associations', 'Covers insolvent ADMITTED carriers only; NEVER use in sales advertising', 'Mentioning state guaranty coverage as a reassurance during a pitch'],
        ],
        retrieval: [
          'What distinguishes illegal Twisting from illegal Churning under NAIC Unfair Trade Practices?',
          'What two rights does the Gramm-Leach-Bliley Act (GLBA) require financial institutions to disclose to customers?',
        ],
        transfer: 'Anchor Twisting = outside switch, Churning = inside switch, Rebating = off-policy inducement, FCRA = credit/investigative reports, GLBA = privacy opt-out, §1033 = felony fraud, and NEVER advertise guaranty funds.',
        check: {
          prompt: 'Which federal statute prohibits individuals convicted of a felony involving dishonesty or breach of trust from engaging in the business of insurance without written regulatory consent?',
          choices: [
            '18 U.S.C. §1033',
            'McCarran-Ferguson Act of 1945',
            'Fair Credit Reporting Act',
            'Gramm-Leach-Bliley Privacy Act',
          ],
          answerIndex: 0,
          rationale: 'Federal Violent Crime Control and Law Enforcement Act provisions codified at 18 U.S.C. §1033 criminalize insurance fraud/embezzlement and bar dishonesty felons from working in insurance without written Commissioner consent.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Life Insurance Underwriting, Policies, Provisions, Beneficiaries & Annuities',
    summary: 'Master life underwriting, conditional receipts, term and permanent life products, standard provisions/riders/options, beneficiary and business uses, annuities, 1035 exchanges, and IRC §101 taxation.',
    sections: [
      {
        heading: 'Life Underwriting, MIB, APS, Risk Classes, Conditional Receipts & Replacement',
        keyTerms: ['life underwriting sources', 'MIB and APS', 'preferred standard substandard', 'conditional vs binding receipt', 'replacement free-look delivery'],
        content: 'Life underwriters evaluate mortality risk using the Application (Part 1 general info, Part 2 medical history), Producer’s Report (field underwriting), Attending Physician Statement (APS), paramedical exams/labs, and the Medical Information Bureau (MIB—a nonprofit database of coded health impairments shared by member insurers; insurers CANNOT decline an applicant solely based on an MIB report!). Applicants are classified as Preferred (lowest mortality/lowest rate), Standard (average), Substandard/Rated (higher risk—charged flat extra, table rating, or lien), or Declined. Premium receipts determine temporary coverage: a Conditional Receipt (standard in life insurance) provides coverage from the application/medical exam date ONLY IF the applicant was insurable under the insurer’s underwriting rules on that date; a Binding Receipt (rare in life, common in P&C) grants immediate temporary coverage regardless of insurability until declined. If no initial premium accompanies the application, coverage begins only upon policy delivery, premium collection, AND a signed Statement of Good Health. Policy Replacement rules require a signed Notice Regarding Replacement, notifying the existing insurer, and an extended Free-Look period (typically 30 days on replacements vs. 10 days standard).',
        examples: [
          'An applicant pays the initial premium, receives a Conditional Receipt, passes the paramedical exam at Standard rates, and dies in a car crash before policy printing—the insurer MUST pay the death benefit!',
          'If an MIB hit flags a prior heart murmur, the underwriter orders an Attending Physician Statement (APS) to verify medical facts rather than auto-declining.',
          'Upon delivery of an unpaid C.O.D. policy, the producer must collect the initial modal premium, explain provisions, and obtain a Statement of Good Health.',
        ],
        nonExamples: [
          'Declining a life insurance applicant solely on the basis of an unverified MIB impairment code.',
          'Delivering a policy with no initial premium paid without securing a signed Statement of Good Health.',
        ],
        misconception: 'Many candidates think a Conditional Receipt provides unconditional immediate coverage; unlike a P&C Binding Receipt, a life Conditional Receipt pays ONLY if the applicant actually met underwriting standards on the application/exam date.',
        dataRows: [
          ['MIB Restriction', 'Flags prior coded impairments; NEVER sole basis for adverse action', 'Rejecting an applicant immediately from an MIB code without APS'],
          ['Conditional Receipt', 'Retroactive coverage back to app/exam IF applicant was insurable', 'Confusing Conditional Receipt with an unconditional Binding Receipt'],
          ['Policy Delivery', 'No premium with app -> need delivery + premium + Statement of Good Health', 'Leaving an unpaid policy in a mailbox and calling coverage active'],
        ],
        retrieval: [
          'Why is an insurer prohibited from declining a life application based solely on an MIB report?',
          'What three items are required at policy delivery when no initial premium was collected with the application?',
        ],
        transfer: 'Link MIB -> verify via APS (never sole decline), Conditional Receipt -> insurable-on-date trigger, unpaid app -> delivery + premium + Statement of Good Health, Replacement -> Notice + extended Free-Look.',
        check: {
          prompt: 'When an applicant submits a life application along with the initial premium and receives a Conditional Receipt, under what condition does coverage take effect from the application or exam date?',
          choices: [
            'Found insurable under rules',
            'Producer countersigns receipt',
            'Underwriter prints final policy',
            'First renewal bill clears bank',
          ],
          answerIndex: 0,
          rationale: 'A life Conditional Receipt creates retroactive temporary coverage back to the application or medical exam date solely if the applicant is determined insurable under the carrier’s underwriting guidelines.',
        },
      },
      {
        heading: 'Term & Permanent Life Policies (Whole, Limited-Pay, UL, VUL, IUL & Joint Life)',
        keyTerms: ['level decreasing renewable term', 'straight and limited-pay whole', 'universal life Option A B', 'variable and indexed UL', 'joint first vs survivorship'],
        content: 'Term Life provides pure death protection for a set period with ZERO cash value: Level Term keeps death benefit and premium fixed; Decreasing Term drops face amount over time (commonly paired with amortizing mortgages); Increasing Term matches inflation or Return-of-Premium riders. Renewable Term allows renewal without proof of insurability (at attained-age rates); Convertible Term allows conversion to permanent life without proof of insurability. Whole Life delivers permanent lifetime protection to age 100/121 with fixed level premiums, guaranteed cash value, and guaranteed death benefit: Straight (Continuous-Pay) Whole Life bills to maturity; Limited-Pay Whole Life (e.g., 20-Pay Life, Life Paid-Up at 65) compresses premiums while coverage lasts for life; Single-Premium Whole Life funds coverage in one lump sum (almost always creating a MEC!). Universal Life (UL) unbundles mortality, expenses, and interest—offering flexible premiums, adjustable face amounts, Option A (Level Death Benefit) vs. Option B (Increasing Death Benefit = Face + Cash Value), and a minimum guaranteed interest rate. Variable Life and Variable Universal Life (VUL) invest cash value in Separate Accounts (mutual-fund-like subaccounts), shifting investment risk to the policyowner and requiring BOTH a state Life License AND FINRA Series 6/7 + state securities registration. Indexed UL (IUL) credits interest tied to an equity index with a floor (typically 0%) and cap. Joint Life (First-to-Die) pays on the first death; Survivorship Life (Second-to-Die) pays on the second death and is widely used for federal estate-tax liquidity.',
        examples: [
          'A 20-Pay Whole Life policy reaches paid-up status after 20 annual payments, yet cash value continues growing and coverage stays in force for life.',
          'Universal Life Option B pays the stated Face Amount PLUS accumulated Cash Value at death, carrying higher monthly mortality charges than Option A.',
          'A producer selling Variable Universal Life must hold both a state Life Insurance License and a FINRA securities registration (Series 6 or Series 7).',
        ],
        nonExamples: [
          'Claiming Variable Universal Life guarantees both cash value principal and a fixed investment return (separate-account risk belongs to the policyowner!).',
          'Converting Renewable Term to Whole Life at the original issue age without paying back-premiums (standard conversion uses attained age, no medical exam).',
        ],
        misconception: 'Candidates often mix up Joint Life (First-to-Die, common for dual-income mortgage/business buyouts) with Survivorship Life (Second-to-Die, cheaper per dollar and built for estate taxes after the marital deduction).',
        dataRows: [
          ['Term vs. Whole Life', 'Term = pure protection, $0 cash value; Whole = lifetime + guaranteed CV', 'Believing 20-Pay Whole Life expires after 20 years instead of becoming paid-up'],
          ['UL Option A vs. B', 'Option A = Level DB (corridor shrinks); Option B = Increasing (Face + CV)', 'Thinking UL premiums are rigid like Straight Whole Life'],
          ['VUL vs. IUL', 'VUL = Separate Account securities license required; IUL = General Account floor/cap', 'Selling Variable Life with only a state Life Insurance license'],
        ],
        retrieval: [
          'What two licenses must a producer hold before soliciting a Variable Universal Life policy?',
          'How do Universal Life Death Benefit Option A and Option B differ in payout structure?',
        ],
        transfer: 'Anchor Term = temporary/$0 CV, Convertible = no exam, Whole = fixed/guaranteed, UL = flexible (A level, B face+CV), VUL = separate account + FINRA license, Survivorship = 2nd death estate tax.',
        check: {
          prompt: 'Which life insurance contract pays its death benefit solely upon the death of the second insured and is frequently selected by married couples to fund estate settlement costs?',
          choices: [
            'Survivorship policy',
            'Decreasing mortgage term',
            'Joint first-to-die coverage',
            'Annual renewable group term',
          ],
          answerIndex: 0,
          rationale: 'Survivorship (Second-to-Die) life insures two lives under one policy and pays the death benefit after the second insured dies, aligning with estate tax liquidity needs.',
        },
      },
      {
        heading: 'Standard Life Policy Provisions, Riders, Nonforfeiture, Dividend & Settlement Options',
        keyTerms: ['incontestability and suicide 2-year', 'grace period and reinstatement', 'nonforfeiture three options', 'dividend five options', 'settlement and waiver riders'],
        content: 'Standard Life Policy Provisions protect consumers: Entire Contract (policy + attached copy of application—insurer cannot change terms unilaterally); Grace Period (typically 30–31 days after due date during which coverage stays active; if death occurs, overdue premium is deducted); Incontestability Clause (after 2 years in force, insurer cannot void the policy for misstatements on the application, except nonpayment or lack of insurable interest); Suicide Clause (if insured dies by suicide within the first 2 years, insurer refunds premiums paid rather than paying the face amount); Misstatement of Age/Sex (never voids policy—adjusts death benefit to what premium would have bought at true age/sex); Reinstatement (typically within 3–5 years after lapse with proof of insurability plus back premiums and interest). Nonforfeiture Options protect permanent cash value upon surrender/lapse: (1) Cash Surrender, (2) Reduced Paid-Up (permanent, smaller face amount, no future premiums), and (3) Extended Term (AUTOMATIC default if none chosen—keeps SAME face amount as term insurance for as long as cash value buys!). Participating Dividend Options include Cash, Reduce Premium, Accumulate at Interest (interest is taxable), Paid-Up Additions (buys extra paid-up whole life—no exam!), and One-Year Term. Key Riders: Waiver of Premium (waives premiums during total disability after 6-month wait), Guaranteed Insurability (buy extra coverage at set ages/events without exam), Accidental Death Benefit (AD&D / double indemnity), and Accelerated Death Benefit (advances part of death benefit upon terminal illness). Settlement Options govern payout: Lump Sum (tax-free), Interest Only (interest taxable), Fixed Period, Fixed Amount, and Life Income (annuitized).',
        examples: [
          'If a policyowner stops paying Whole Life premiums and makes no election after the grace period, Extended Term automatically preserves the original face amount for a limited term.',
          'If a 42-year-old applicant accidentally listed age 38 and dies in Year 5, the Misstatement of Age clause adjusts the death benefit downward to the amount premiums would have purchased at age 42.',
          'Choosing Paid-Up Additions (PUA) uses annual mutual policy dividends to purchase small single-premium permanent increments without medical underwriting.',
        ],
        nonExamples: [
          'Voiding a 6-year-old life policy because the insurer discovered an unintentional age error after the insured’s death (Misstatement of Age adjusts benefit, never voids!).',
          'Treating interest earned under the Interest-Only Settlement Option as tax-free death proceeds (principal is tax-free; interest paid is taxable ordinary income!).',
        ],
        misconception: 'Students constantly forget which Nonforfeiture Option is the automatic default (Extended Term—preserves full face amount!) versus which lasts for life (Reduced Paid-Up—smaller permanent face amount).',
        dataRows: [
          ['2-Year Clauses', 'Incontestability (bars rescission after 2y); Suicide (refunds premiums <2y)', 'Thinking Suicide refunds premiums forever or Incontestability covers nonpayment'],
          ['Nonforfeiture Trio', 'Cash Surrender · Reduced Paid-Up (lifetime) · Extended Term (AUTO default)', 'Picking Reduced Paid-Up when asked which keeps the SAME face amount'],
          ['Riders & Dividends', 'Waiver of Premium (6-mo wait); PUA dividends buy permanent coverage no exam', 'Assuming Cash Surrender or Extended Term requires proof of insurability'],
        ],
        retrieval: [
          'What is the automatic default Nonforfeiture Option when a Whole Life policy lapses without an owner election?',
          'How does the Misstatement of Age clause resolve an age discrepancy discovered after the 2-year contestable period?',
        ],
        transfer: 'Anchor 2-year Suicide/Incontestability, Age error -> adjust benefit, Auto Nonforfeiture -> Extended Term (same face), Lifetime Nonforfeiture -> Reduced Paid-Up, Dividends -> PUA grows face/CV without exam.',
        check: {
          prompt: 'When a permanent life insurance policy lapses after the grace period and the owner selects no option, which Nonforfeiture Option does the insurer apply automatically?',
          choices: [
            'Extended term',
            'Cash surrender payout',
            'Reduced paid-up whole life',
            'One-year term dividend plan',
          ],
          answerIndex: 0,
          rationale: 'Extended Term is the automatic default Nonforfeiture Option, using net cash value as a single premium to keep the full original face amount active as term coverage for as long as funds last.',
        },
      },
      {
        heading: 'Beneficiaries, Distribution Clauses, Business Uses & Group Life Conversion',
        keyTerms: ['revocable vs irrevocable', 'per stirpes vs per capita', 'common disaster spendthrift', 'key person buy-sell', 'group conversion 31 days'],
        content: 'Policyowners designate Primary (first in line), Contingent/Secondary (collects if primary predeceases insured), and Tertiary beneficiaries. A Revocable beneficiary can be changed anytime by the owner; an Irrevocable beneficiary holds a vested interest and must give written consent before the owner changes beneficiaries, takes policy loans, or assigns/surrenders the contract. Distribution methods: Per Stirpes ("by the branch") passes a deceased beneficiary’s share down to that beneficiary’s living descendants; Per Capita ("by the head") divides proceeds equally ONLY among surviving named beneficiaries. Under the Uniform Simultaneous Death Act / Common Disaster Clause, if insured and primary beneficiary die together and order of death cannot be proven, the INSURED is presumed to have survived the beneficiary—routing proceeds to the Contingent beneficiary (avoiding probate in the primary’s estate!). A Spendthrift Clause shields death proceeds held by the insurer from the beneficiary’s creditors and prevents reckless lump-sum commutation. Business Life uses: Key Person Insurance (business is owner, payor, and beneficiary—premiums are NOT tax-deductible, death benefit is generally tax-free); Buy-Sell Agreements fund business succession via Cross-Purchase (each partner buys policies on the others: N × (N − 1) policies) or Entity Purchase / Stock Redemption (business buys 1 policy per owner = N policies). Group Life (typically annual renewable term) covers employees under a Master Policy (employees receive Certificates of Insurance); contributory plans generally require >= 75% eligible participation (noncontributory = 100%). Upon leaving employment, an employee has a 31-DAY Group Conversion Privilege to convert to an INDIVIDUAL PERMANENT policy without proof of insurability (at attained-age rates); if the worker dies during the 31-day conversion window before converting, the group death benefit STILL pays!',
        examples: [
          'Three partners in a Cross-Purchase Buy-Sell need 3 × (3 − 1) = 6 life policies; an Entity Purchase agreement requires only 3 policies.',
          'An insured names two children equally Per Stirpes; Child A dies before the insured leaving two grandchildren. At death, Child B receives 50% and Child A’s two children split Child A’s 50% (25% each).',
          'A laid-off worker dies on Day 18 after job termination before converting group term life—the group carrier MUST pay the full face amount under the 31-day conversion rule.',
        ],
        nonExamples: [
          'Deducting Key Person life insurance premiums as an ordinary business expense on the company’s corporate tax return (IRC §264 bars deduction!).',
          'Attempting to convert departing Group Term Life into an Individual Term policy without a medical exam (group conversion is strictly to Individual PERMANENT insurance!).',
        ],
        misconception: 'Candidates frequently forget that Group Life Conversion within 31 days converts to Individual PERMANENT life (never individual term!), and mix up Per Stirpes (heirs inherit deceased parent’s share) with Per Capita (survivors split equally).',
        dataRows: [
          ['Per Stirpes / Capita', 'Per Stirpes = deceased beneficiary’s branch inherits; Per Capita = survivors only', 'Dividing a Per Stirpes payout exclusively among surviving children'],
          ['Business Life', 'Key Person: nondeductible premium, tax-free DB; Cross = N(N-1), Entity = N', 'Deducting Key Person premiums while claiming tax-free proceeds'],
          ['Group Life Rules', 'Master Policy -> Certificates; 31-day conversion to Permanent (no exam)', 'Converting group term to individual term or losing coverage on Day 15'],
        ],
        retrieval: [
          'How many individual life policies are required for 4 co-owners under a Cross-Purchase Buy-Sell versus an Entity Purchase Buy-Sell?',
          'Under the Common Disaster Clause, who is legally presumed to have died first when insured and primary beneficiary perish together?',
        ],
        transfer: 'Anchor Irrevocable = written consent, Per Stirpes = family branch, Common Disaster = insured survives primary -> Contingent pays, Key Person = no deduction, Group = 31 days to Individual Permanent.',
        check: {
          prompt: 'When an employee terminates employment under an employer-sponsored group life plan, within how many days may the worker convert coverage to an individual permanent policy without medical underwriting?',
          choices: [
            '31 days',
            '60 calendar days',
            '14 business days',
            '90 days after notice',
          ],
          answerIndex: 0,
          rationale: 'Standard group life policies provide a 31-day conversion window after termination to convert to an individual permanent policy without proof of insurability, and remain in force during those 31 days.',
        },
      },
      {
        heading: 'Annuities, Exclusion Ratio, 1035 Exchanges, MEC 7-Pay Test & IRC §101 Taxation',
        keyTerms: ['fixed variable indexed annuity', 'immediate vs deferred SPIA', 'annuity exclusion ratio', 'IRC 1035 tax-free exchange', 'MEC 7-pay test IRC 101'],
        content: 'Annuities protect against outliving income (longevity risk) and grow tax-deferred. Funding/payout timing distinguishes Immediate Annuities (SPIA—funded by one lump sum, income starts within 12 months) from Deferred Annuities (accumulation phase then annuitization later). By investment risk: Fixed Annuities (General Account, guaranteed minimum interest, fixed dollar payouts—exposed to purchasing-power/inflation risk), Variable Annuities (Separate Account subaccounts, variable accumulation/annuity units, owner bears investment risk, FINRA + Life license required), and Fixed Indexed Annuities (General Account, interest linked to an index with 0% floor and participation rate/cap). Payout options: Straight Life (highest monthly payout, stops at death—$0 to heirs), Life with Period Certain (e.g., 10-year certain), Refund Life (pays remaining principal), and Joint & Survivor. Nonqualified Annuity Taxation: random withdrawals BEFORE annuitization are taxed LIFO (Last-In, First-Out—taxable earnings come out first, plus a 10% IRS penalty if under age 59½!); once ANNUITIZED, each payment splits tax-free principal return from taxable gain via the Exclusion Ratio = Investment in Contract ÷ Expected Return (until full cost basis is recovered, after which 100% is taxable). Under IRC §1035, policyowners may execute tax-free exchanges: Life -> Life, Life -> Annuity, Annuity -> Annuity, or Life/Annuity -> Tax-Qualified LTC—NEVER Annuity -> Life! Under TAMRA (1988), a life policy failing the 7-Pay Test (overfunded in its first 7 years) becomes a Modified Endowment Contract (MEC): its death benefit stays tax-free under IRC §101, yet lifetime loans/withdrawals flip from FIFO to LIFO taxation plus a 10% penalty before age 59½—and MEC status is permanent! Standard life death benefits paid to named beneficiaries are generally 100% federal income-tax-free under IRC §101 (except Transfer-for-Value violations).',
        examples: [
          'Exclusion Ratio math: $100,000 after-tax investment ÷ $200,000 expected return = 50% exclusion ratio -> on a $1,000 monthly payout, $500 is tax-free basis recovery and $500 is taxable ordinary income.',
          'IRC §1035 exchange: exchanging an appreciated Whole Life contract into a Deferred Annuity defers gain tax-free, whereas exchanging a Deferred Annuity into Whole Life triggers immediate ordinary income tax on gain!',
          'MEC trap: funding a Single-Premium Whole Life policy violates the 7-Pay Test, permanently converting policy loans into taxable LIFO distributions (with 10% penalty if under 59½).',
        ],
        nonExamples: [
          'Attempting a tax-free IRC §1035 exchange from a Deferred Annuity into a Universal Life insurance policy (Annuity -> Life is taxable!).',
          'Claiming a Modified Endowment Contract loses its IRC §101 federal income-tax-free death benefit (MEC penalizes lifetime distributions/loans, NOT the death benefit!).',
        ],
        misconception: 'Examinees frequently think a MEC makes the life insurance death benefit taxable (false—death benefit remains income-tax-free under IRC §101; only lifetime loans/withdrawals become LIFO + 10% under 59½!) or forget that 1035 exchanges work Life->Annuity but NEVER Annuity->Life.',
        dataRows: [
          ['Annuity Tax Rules', 'Pre-annuitization = LIFO (+10% <59½); Annuitized = Exclusion Ratio (Basis/ExpRet)', 'Applying FIFO basis-first recovery to a nonqualified annuity withdrawal'],
          ['IRC §1035 Rules', 'Allowed: Life->Life, Life->Annuity, Annuity->Annuity, either->LTC; NO Annuity->Life', 'Advising a client to do a tax-free 1035 swap from an annuity into life'],
          ['MEC 7-Pay Test', 'Fails 7-Pay -> permanent MEC; DB still tax-free, loans/withdrawals LIFO +10%', 'Believing a MEC can be reversed later or makes death proceeds taxable'],
        ],
        retrieval: [
          'How do you compute the tax-free portion of an annuitized nonqualified annuity payment using the Exclusion Ratio?',
          'Which direction is strictly disallowed for a tax-free IRC §1035 exchange between life insurance and annuities?',
        ],
        transfer: 'Anchor Exclusion Ratio = Investment / Expected Return, Pre-annuitization & MEC loans = LIFO (+10% <59½), 1035 = Life->Annuity OK / Annuity->Life NO, IRC §101 = tax-free death benefit.',
        check: {
          prompt: 'Which contract swap is NOT eligible for tax-free deferral under Internal Revenue Code Section 1035?',
          choices: [
            'Annuity into life insurance',
            'Whole life into deferred annuity',
            'Variable annuity into fixed annuity',
            'Universal life into qualified LTC',
          ],
          answerIndex: 0,
          rationale: 'IRC §1035 permits tax-free exchanges from Life to Life, Life to Annuity, Annuity to Annuity, or either to qualified LTC, but strictly disallows exchanging an Annuity into Life insurance.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Accident, Health, Disability, LTC, Medicare, COBRA & Health Taxation',
    summary: 'Evaluate NAIC uniform health provisions, managed care and ACA cost-sharing, disability and LTC policies, Medicare Parts A–D and Medigap, COBRA, HIPAA, and IRC §104–§106 taxation.',
    sections: [
      {
        heading: 'NAIC Uniform Mandatory & Optional Health Policy Provisions & Coordination of Benefits',
        keyTerms: ['12 mandatory uniform provisions', 'grace period 7 10 31 days', 'notice 20 proof 90 days', 'legal actions 60 days 3 years', 'COB birthday rule'],
        content: 'The NAIC Uniform Individual Accident and Sickness Policy Provisions Law establishes 12 Mandatory Provisions (must appear in every individual health contract) and 11 Optional Provisions (may be included at insurer’s choice). Memorize exact Mandatory timelines: Entire Contract; Time Limit on Certain Defenses (after 2 or 3 years—typically 2 years—insurer cannot void policy for misstatements except FRAUD, unlike life incontestability which bars even fraud after 2 years!); Grace Period (7 days for weekly premium, 10 days for monthly premium, 31 days for all other modes—quarterly/semiannual/annual); Reinstatement (covers accidents IMMEDIATELY upon reinstatement, sickness after a 10-day waiting period!); Notice of Claim (within 20 days); Claim Forms (insurer must supply within 15 days); Proof of Loss (within 90 days of loss, or up to 1 year if not reasonably possible); Time of Payment of Claims (immediately upon proof); Legal Actions (insured cannot sue earlier than 60 days after proof of loss, nor later than 3 years after proof of loss); Change of Beneficiary; Physical Exam & Autopsy; Payment of Claims. Key Optional Provisions: Change of Occupation (adjusts benefits/rates for more/less hazardous work), Misstatement of Age, Illegal Occupation, Intoxicants & Narcotics, and Pre-existing Conditions. Under Coordination of Benefits (COB) for dual group coverage, the Birthday Rule assigns primary coverage for dependent children to the parent whose birthday (month and day—NOT birth year!) occurs earlier in the calendar year.',
        examples: [
          'A monthly-billed disability policy enjoys a 10-day Grace Period; a quarterly-billed policy gets 31 days; a weekly industrial policy gets 7 days.',
          'After an individual health policy is reinstated on May 1, a broken leg on May 3 is covered immediately, whereas a new flu hospitalization on May 5 is excluded during the 10-day sickness wait.',
          'Parent A was born March 14, 1988 and Parent B was born September 2, 1982—under the COB Birthday Rule, Parent A’s plan is PRIMARY for their children because March precedes September.',
        ],
        nonExamples: [
          'Assigning primary COB status for children to the older parent born in an earlier year rather than the earlier calendar month/day.',
          'Filing a lawsuit against a health insurer 30 days after submitting Proof of Loss (Legal Actions requires waiting at least 60 days!).',
        ],
        misconception: 'Candidates routinely confuse Life Incontestability with Health Time Limit on Certain Defenses (health policies allow contesting FRAUD even after the 2-year window!) and forget the 7 / 10 / 31-day health grace-period split.',
        dataRows: [
          ['Health Grace Periods', '7 days (weekly) · 10 days (monthly) · 31 days (quarterly/semiannual/annual)', 'Applying a flat 31-day grace period to a monthly health policy'],
          ['Claim Timelines', 'Notice 20d · Forms 15d · Proof 90d · Legal Actions: wait 60d, max 3 yrs', 'Reversing Notice of Claim (20d) and Claim Forms (15d)'],
          ['Reinstatement & COB', 'Reinstatement: Accident immediate, Sickness 10d wait; COB = earlier month/day', 'Using parent birth year instead of calendar month/day in COB'],
        ],
        retrieval: [
          'What are the three exact NAIC health insurance grace-period durations by premium payment mode?',
          'How does a reinstated individual health policy treat an accidental injury versus a sickness occurring 4 days after reinstatement?',
        ],
        transfer: 'Drill 7-10-31 Grace, 20-15-90-60-3 Claim Clock, Accident Immediate / Sickness 10d on Reinstatement, Fraud always contestable in health, and COB Birthday = Month/Day only.',
        check: {
          prompt: 'Under the NAIC Uniform Individual Health Policy Provisions, what minimum Grace Period applies to a policy whose premiums are billed monthly?',
          choices: [
            '10 days',
            '7 days for all monthly plans',
            '31 days standard monthly period',
            '45 days statutory extension',
          ],
          answerIndex: 0,
          rationale: 'NAIC uniform mandatory health provisions establish a 7-day grace period for weekly policies, 10 days for monthly policies, and 31 days for all less-frequent payment modes.',
        },
      },
      {
        heading: 'Medical Expense Plans, Managed Care (HMO/PPO/POS), HDHP/HSA, Cost-Sharing & ACA Tiers',
        keyTerms: ['HMO capitation PCP gatekeeper', 'PPO vs POS networks', 'HDHP and HSA triple tax', 'deductible coinsurance OOP max', 'ACA 10 EHB metal tiers'],
        content: 'Managed care structures balance provider freedom and cost control: Health Maintenance Organizations (HMOs) emphasize preventive care, require a Primary Care Physician (PCP) gatekeeper for specialist referrals, pay providers via Capitation (fixed per-member-per-month fee), and cover zero out-of-network care except true emergencies; Preferred Provider Organizations (PPOs) charge no gatekeeper referrals and cover out-of-network care at higher deductibles/coinsurance; Point-of-Service (POS) plans combine an HMO PCP gatekeeper with a PPO-style out-of-network option. Consumer-directed High-Deductible Health Plans (HDHPs) pair with Health Savings Accounts (HSAs) offering triple tax advantages (tax-deductible contributions, tax-free growth, tax-free qualified medical withdrawals; unused balances roll over forever and belong to the employee—unlike Flexible Spending Accounts/FSAs, which follow "use-it-or-lose-it" with limited carryover/grace rules!). Cost-Sharing Math: Insured pays 100% up to the Deductible, then shares expenses by Coinsurance (e.g., 80/20 means insurer pays 80%, insured pays 20%) until reaching the annual Out-of-Pocket Maximum (Stop-Loss), after which the insurer pays 100% of covered in-network costs! Under the Affordable Care Act (ACA), individual and small-group plans must cover 10 Essential Health Benefits (EHB), eliminate pre-existing condition exclusions and annual/lifetime EHB dollar limits, cover dependents to age 26, and classify Actuarial Value into four Metal Tiers: Bronze (60%), Silver (70%), Gold (80%), and Platinum (90%).',
        examples: [
          'Cost-Sharing Math: $10,000 covered bill with $1,000 deductible, 80/20 coinsurance, and $5,000 OOP max -> Insured pays $1,000 + 20% × ($10,000 − $1,000) = $2,800; Insurer pays $7,200.',
          'On a $50,000 hospital bill with the same plan, raw insured share ($1,000 + $9,800 = $10,800) is capped at the $5,000 OOP Max; Insurer pays $45,000!',
          'An HMO doctor paid $45 per enrolled member per month regardless of visit count is compensated through Capitation.',
        ],
        nonExamples: [
          'Forfeiting an unused $4,200 HSA balance at December 31 (HSAs are portable and roll over indefinitely—never use-it-or-lose-it!).',
          'Claiming Bronze ACA plans have 90% actuarial value and lowest deductibles (Bronze = 60% AV / lowest premium / highest cost-sharing!).',
        ],
        misconception: 'Test-takers frequently forget to subtract the deductible BEFORE multiplying by the insured’s coinsurance percentage, or confuse HSA rollover ownership with employer-owned FSA use-it-or-lose-it rules.',
        dataRows: [
          ['HMO / PPO / POS', 'HMO: PCP gatekeeper + capitation; PPO: open network; POS: hybrid', 'Thinking PPOs require PCP referrals before seeing in-network specialists'],
          ['HSA vs. FSA', 'HSA: requires HDHP, portable, rolls over; FSA: no HDHP needed, limited rollover', 'Assuming any PPO enrollee can contribute to a tax-advantaged HSA'],
          ['ACA Metal Tiers', 'Bronze 60% · Silver 70% · Gold 80% · Platinum 90% Actuarial Value', 'Reversing Bronze (60%) and Platinum (90%) actuarial coverage shares'],
        ],
        retrieval: [
          'On a $20,000 covered claim with a $2,000 deductible, 70/30 coinsurance, and $8,000 OOP max, how much does the insured pay?',
          'How does an HMO’s Capitation payment model differ from standard Fee-for-Service billing?',
        ],
        transfer: 'Compute Insured OOP = min(OOP Max, Deductible + (Bill − Deductible) × InsuredCoins%), map HMO = PCP + capitation, HSA = HDHP + rollover, ACA = 60/70/80/90 Bronze-Silver-Gold-Platinum.',
        check: {
          prompt: 'An insured incurs a $10,000 covered in-network hospital bill under a policy with a $1,000 deductible, 80/20 coinsurance, and a $5,000 out-of-pocket maximum. What total amount does the insured pay?',
          choices: [
            '$2,800',
            '$3,000 total payment',
            '$2,000 flat coinsurance',
            '$5,000 full stop-loss cap',
          ],
          answerIndex: 0,
          rationale: 'First apply the $1,000 deductible, leaving $9,000 subject to 20% insured coinsurance ($1,800), for a total insured out-of-pocket cost of $1,000 + $1,800 = $2,800 (well under the $5,000 cap).',
        },
      },
      {
        heading: 'Disability Income Insurance, SSDI & Long-Term Care (LTC) Policies',
        keyTerms: ['own-occupation vs any-occupation', 'elimination and benefit period', 'residual partial disability', 'SSDI 5-month waiting period', 'LTC 2-of-6 ADLs tax-qualified'],
        content: 'Disability Income (DI) insurance replaces lost earned income (typically capped at 60%–70% of gross income to prevent overinsurance/malingering). Definitions of Total Disability drive pricing: Own-Occupation (strongest/most expensive—pays if unable to perform your specific occupation, e.g., a surgeon with a hand injury) versus Any-Occupation (strictest—requires inability to perform any occupation reasonably suited to education, training, and experience). Key timing parameters: the Elimination Period is a time deductible (e.g., 30, 60, 90, or 180 days before benefits start—LONGER elimination period = LOWER premium); the Benefit Period is the maximum duration benefits pay (e.g., 2 years, 5 years, or to age 65—LONGER benefit period = HIGHER premium). Residual Disability pays a proportional benefit when a recovering worker returns part-time with reduced earnings; Presumptive Disability waives the elimination period automatically for permanent loss of sight, speech, hearing, or two limbs. Social Security Disability Insurance (SSDI) applies a strict "any substantial gainful activity" test expected to last >= 12 months or end in death, with a mandatory 5-FULL-MONTH waiting period before cash benefits begin! Long-Term Care (LTC) insurance covers custodial, intermediate, and skilled care (which Medicare does NOT cover long-term!). Tax-Qualified LTC benefit triggers require a licensed healthcare practitioner to certify inability to perform at least 2 OF 6 Activities of Daily Living (ADLs: Bathing, Continence, Dressing, Eating, Toileting, Transferring) expected to last >= 90 days, OR severe Cognitive Impairment (e.g., Alzheimer’s). Guaranteed Renewable policies permit class-wide (not individual) rate increases; Noncancelable policies guarantee both renewability AND fixed premiums!',
        examples: [
          'Increasing a disability policy’s Elimination Period from 30 days to 90 days lowers the annual premium because the insured retains 60 extra days of short-term income risk.',
          'Under Tax-Qualified LTC, a retiree with severe Alzheimer’s who can still bathe and dress independently still qualifies via the Severe Cognitive Impairment trigger.',
          'Under a Noncancelable DI policy, the insurer can NEVER cancel coverage or raise premiums while paid on time; under a Guaranteed Renewable policy, the insurer may raise rates for an entire risk class.',
        ],
        nonExamples: [
          'Relying on Original Medicare to pay for multi-year custodial assisted-living care (Medicare excludes long-term custodial care!).',
          'Expecting SSDI monthly benefits to start 30 days after a severe injury (SSDI enforces a full 5-month waiting period and 12-month duration test!).',
        ],
        misconception: 'Examinees routinely confuse Noncancelable (guaranteed renewable AND guaranteed level premium) with Guaranteed Renewable (guaranteed renewability ONLY—insurer can raise premiums for an entire state risk class).',
        dataRows: [
          ['DI Definitions', 'Own-Occ (specific job, higher premium) vs. Any-Occ (suited by training)', 'Assuming Any-Occupation pays a surgeon who can still teach medical school'],
          ['DI Timing & SSDI', 'Longer Elimination = Lower premium; SSDI = 5-month wait + >=12-mo disability', 'Thinking longer Elimination Periods increase disability insurance premiums'],
          ['LTC Benefit Triggers', '2 of 6 ADLs (>=90 days) OR Severe Cognitive Impairment; 30-day free-look', 'Requiring 4 of 6 ADLs or a prior 3-day hospital stay for modern LTC'],
        ],
        retrieval: [
          'Name all six Activities of Daily Living (ADLs) used to trigger Tax-Qualified Long-Term Care benefits.',
          'How does a Noncancelable renewability provision differ from a Guaranteed Renewable provision?',
        ],
        transfer: 'Anchor Own-Occ = liberal/pricey, Longer Elimination = cheaper, SSDI = 5-mo wait + 12-mo/death test, LTC = 2-of-6 ADLs or Cognitive Impairment, Noncancelable = locked rate vs. Guaranteed Renewable = class hikes allowed.',
        check: {
          prompt: 'How many full calendar months must an eligible disabled worker wait after disability onset before Social Security Disability Insurance (SSDI) cash benefits begin?',
          choices: [
            '5 full months',
            '12 full calendar months',
            '2 full waiting months',
            '9 full statutory months',
          ],
          answerIndex: 0,
          rationale: 'SSDI imposes a mandatory 5-full-month waiting period after onset for qualifying disabilities expected to last at least 12 months or result in death.',
        },
      },
      {
        heading: 'Medicare Parts A–D, Medigap Plans A–N, Enrollment Windows, Penalties & Medicaid',
        keyTerms: ['Medicare Parts A B C D', 'Medigap Plans A through N', 'IEP GEP SEP OEP windows', 'Part B 10% Part D 1% penalty', 'Medicaid dual eligibility'],
        content: 'Medicare is federal health insurance primarily for adults age 65+ (and individuals receiving SSDI for 24 months or with ESRD/ALS). Four Parts: Part A (Hospital Insurance—inpatient hospital, skilled nursing up to 100 days after 3-day inpatient stay, hospice, home health; premium-free with 40 quarters/10 years of Medicare payroll taxes); Part B (Medical Insurance—outpatient doctor visits, lab tests, durable medical equipment; monthly premium + annual deductible + 20% coinsurance with NO annual OOP cap!); Part C (Medicare Advantage—private CMS-approved HMO/PPO plans bundling Part A, Part B, and usually Part D with an annual OOP cap); Part D (Prescription Drug Plans—standalone PDP or inside Part C). Medigap (Medicare Supplement) standardized plans A–N (Plans C and F unavailable to those newly eligible on/after Jan 1, 2020) fill Original Medicare A/B gaps—you CANNOT hold both Medigap and Medicare Advantage simultaneously, and the 6-month Medigap Open Enrollment Period begins when age 65+ AND enrolled in Part B (guaranteed issue, no medical underwriting!). Enrollment Periods: Initial Enrollment Period (IEP) spans 7 months (3 months before, birth month, 3 months after turning 65); General Enrollment Period (GEP) runs Jan 1–Mar 31; Annual Open Enrollment (OEP) runs Oct 15–Dec 7; Special Enrollment Period (SEP) applies when leaving active employer group coverage (8 months for Part B). Late Enrollment Penalties: Part B adds +10% FOR LIFE for every FULL 12-month period delayed without creditable coverage; Part D adds +1% of the national base beneficiary premium FOR LIFE for every month delayed (>= 63 continuous days without creditable drug coverage)! Medicaid is a joint federal-state means-tested program for low-income individuals (and the primary payer of long-term nursing-home custodial care); Dual Eligibles qualify for both Medicare (primary) and Medicaid (secondary).',
        examples: [
          'Part B Late Penalty: Delaying Part B without creditable coverage for 30 months equals 2 FULL 12-month periods -> +20% permanent surcharge on the Part B monthly premium!',
          'Part D Late Penalty: Delaying Part D 24 months without creditable drug coverage -> 24 × 1% = 24% × national base premium (rounded to nearest $0.10) added permanently.',
          'Medigap Open Enrollment: A 65-year-old who enrolls in Part B gets 6 guaranteed-issue months to buy any Medigap plan sold in their state regardless of pre-existing health conditions.',
        ],
        nonExamples: [
          'Selling a Medigap Plan G supplement to a retiree who is actively enrolled in a Medicare Advantage (Part C) plan (strictly illegal duplication!).',
          'Telling a 65-year-old that Part B’s 10% late penalty drops off after 3 years of on-time payments (both Part B and Part D penalties last for LIFE!).',
        ],
        misconception: 'Candidates frequently think Part B late penalties prorate partial years (they count ONLY full 12-month periods × 10%!), or forget that Medigap pairs ONLY with Original Medicare—never with Medicare Advantage.',
        dataRows: [
          ['Medicare A-D', 'A=Hospital · B=Medical (80/20) · C=Advantage · D=Rx Drugs', 'Thinking Original Medicare Part B has an annual out-of-pocket cap'],
          ['Late Penalties', 'Part B: +10% per FULL 12-mo year; Part D: +1% per month (>63d gap)', 'Prorating Part B late penalty for 18 months as 15% instead of 10%'],
          ['Medigap & Medicaid', 'Medigap A–N (6-mo OEP w/ Part B, no Part C overlap); Medicaid = means-tested', 'Selling Medigap alongside Medicare Advantage or forgetting Plans C/F cutoff'],
        ],
        retrieval: [
          'What exact permanent percentage penalty applies if a beneficiary delays Medicare Part B without creditable coverage for 38 months?',
          'Why is it illegal to sell a Medigap policy to someone enrolled in a Medicare Advantage plan?',
        ],
        transfer: 'Pin A=Hospital, B=Medical (+10%/full yr), C=Advantage (no Medigap!), D=Rx (+1%/mo), IEP=7 mos (3-1-3), OEP=Oct 15–Dec 7, Medigap OEP=6 mos on Part B, Medicaid=means-tested.',
        check: {
          prompt: 'Without creditable employer coverage, a beneficiary delays enrolling in Medicare Part B for 38 months past initial eligibility. What permanent percentage surcharge is added to the Part B premium?',
          choices: [
            '30 percent',
            '38 percent flat surcharge',
            '10 percent single-year fee',
            '20 percent two-year cap',
          ],
          answerIndex: 0,
          rationale: 'Medicare Part B imposes a permanent 10% penalty for each FULL 12-month period of delay without creditable coverage; 38 months contains 3 full 12-month periods (3 × 10% = 30%).',
        },
      },
      {
        heading: 'Group Health, COBRA (18/29/36 Months), HIPAA Portability & IRC §104–§106 Taxation',
        keyTerms: ['COBRA 20 employees 102%', 'COBRA 18 29 36 months', 'HIPAA portability privacy', 'IRC 104 105 106 tax rules', 'group disability taxability'],
        content: 'Group Health plans underwrite the group as a whole (experience rating for large groups, community rating for small ACA groups), issuing a Master Contract to the employer and Certificates of Coverage to employees. COBRA (Consolidated Omnibus Budget Reconciliation Act) applies to private employers with >= 20 EMPLOYEES on >50% of typical business days in the prior calendar year. Maximum continuation durations depend on the Qualifying Event: 18 MONTHS for voluntary/involuntary termination (EXCEPT gross misconduct!) or reduction in hours; 29 MONTHS total (+11-month extension) if a qualified beneficiary is determined disabled by Social Security within the first 60 days of COBRA; 36 MONTHS for dependents upon the covered employee’s death, divorce/legal separation, Medicare entitlement, or child aging out at 26. Beneficiaries have 60 days to elect COBRA and may be charged up to 102% of the full group premium (100% + 2% admin fee), or up to 150% during the 11-month disability extension (months 19–29)! HIPAA guarantees group health portability, bans discrimination by health status, and establishes Privacy/Security Rules for Protected Health Information (PHI). Health & Disability Tax Rules (IRC §104, §105, §106): Employer-paid group health premiums are tax-deductible to the employer and TAX-FREE to employees (§106), and medical reimbursements are tax-free (§105(b)). For Disability Income: follow the "Tax-Now OR Tax-Later" rule—if an individual pays premiums with AFTER-TAX dollars, DI benefits are 100% TAX-FREE (§104(a)(3)); if an EMPLOYER pays premiums tax-free (or employee pays pre-tax via §125 cafeteria plan), DI benefits are 100% TAXABLE ordinary income; if employer and employee split premiums (e.g., 60%/40%), benefits are taxed in exact proportion to the employer-paid share!',
        examples: [
          'COBRA Math: Full monthly group premium (employer $600 + employee $200 = $800) -> Maximum standard COBRA charge = $800 × 102% = $816/month (or $800 × 150% = $1,200 during months 19–29 disability extension).',
          'Disability Tax Math: Employer pays 75% of group long-term disability premiums and employee pays 25% with after-tax dollars -> 75% of monthly disability benefits are taxable and 25% are tax-free!',
          'Terminating an employee for proven embezzlement (gross misconduct) disqualifies the employee from federal COBRA continuation rights.',
        ],
        nonExamples: [
          'Requiring a 12-employee family business to offer federal COBRA continuation coverage (federal COBRA threshold is >= 20 employees; state mini-COBRA may apply separately).',
          'Treating individual disability income premiums paid personally as tax-deductible while claiming benefits will also be tax-free.',
        ],
        misconception: 'Test-takers regularly forget the 150% COBRA premium cap during the 11-month SSA disability extension (months 19–29) and assume all disability benefits are always tax-free regardless of who paid the premiums.',
        dataRows: [
          ['COBRA Durations', '18 mo (term/hours) · 29 mo (SSA disability) · 36 mo (death/divorce/age 26)', 'Granting COBRA after termination for proven gross misconduct'],
          ['COBRA Rate & Size', '>=20 employees; 60-day election; max 102% rate (150% in mos 19–29)', 'Charging COBRA enrollees 102% of only the employee-paid portion'],
          ['IRC §104–§106 Tax', 'After-tax DI premium -> tax-free benefit; Pre-tax/Employer DI -> taxable', 'Deducting individual disability premiums on Form 1040'],
        ],
        retrieval: [
          'Under what exact qualifying events does federal COBRA extend coverage for 18, 29, and 36 months respectively?',
          'When are Disability Income benefits taxable versus tax-free under IRC §104 and §105?',
        ],
        transfer: 'Anchor COBRA = >=20 staff, 18/29/36 mos, 60d election, 102%/150% full rate; DI Tax = After-Tax In -> Tax-Free Out, Employer/Pre-Tax In -> Taxable Out; Employer medical = deductible & §106 tax-free.',
        check: {
          prompt: 'When an employer pays 100 percent of group health premiums and 100 percent of group long-term disability premiums on a tax-deductible basis, how are disability benefit payouts taxed to a disabled worker?',
          choices: [
            'Fully taxable income',
            'Completely tax-free proceeds',
            'Taxed strictly as capital gains',
            'Fifty percent tax-exempt',
          ],
          answerIndex: 0,
          rationale: 'Under IRC §104 and §105, when an employer pays 100% of disability insurance premiums without taxing them as employee wages, 100% of subsequent disability benefits are taxable ordinary income.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Property & Casualty Fundamentals, Homeowners, Auto, Commercial & Flood',
    summary: 'Compute ACV, coinsurance, pro-rata sharing, and auto split limits; apply Homeowners HO-2 through HO-8, Personal Auto, Commercial Property/CGL/BOP, Workers’ Comp, Umbrella SIR, and NFIP flood coverage.',
    sections: [
      {
        heading: 'P&C Valuation (ACV/RC/Agreed Value), Coinsurance, Pro Rata Sharing, Subrogation & Torts',
        keyTerms: ['ACV replacement minus depreciation', 'coinsurance did over should', 'pro rata other insurance', 'subrogation indemnity', 'four elements of negligence'],
        content: 'Property & Casualty policies enforce the Principle of Indemnity (restore the insured financially—never profit from a loss!). Valuation methods: Actual Cash Value (ACV) = Replacement Cost − Depreciation; Replacement Cost (RC) repairs/replaces with like kind and quality without deducting depreciation; Agreed Value waives coinsurance when insured and carrier agree upfront on property value; Stated Amount pays the lesser of ACV, repair cost, or the stated limit; Valued Policy pays the full face amount on a total loss (e.g., fine art). The Coinsurance Formula penalizes underinsurance on partial losses: Payout = (Insurance Carried ÷ Insurance Required) × Loss − Deductible, where Insurance Required = Property Value × Coinsurance % (typically 80%), capped at the Policy Limit (and ratio never exceeds 1.0!). Pro Rata Other Insurance splits a covered loss across concurrent policies by each insurer’s limit share: Insurer A Share = (Limit A ÷ Total Limits) × Loss. Subrogation transfers the insured’s right to sue a negligent third party to the insurer after paying a claim—preventing double recovery! Casualty Liability centers on Tort Law Negligence, which requires ALL FOUR elements: (1) Legal Duty owed, (2) Breach of Duty, (3) Proximate Cause (unbroken chain), and (4) Actual Damages. Strict/Absolute Liability holds parties liable without proving fault (explosives, wild animals, defective products); Vicarious Liability assigns one party’s negligence to another (employer liable for employee’s on-the-job crash—Respondeat Superior).',
        examples: [
          'Coinsurance Math: Building worth $500,000, 80% coinsurance ($400,000 required), $300,000 carried, $80,000 fire loss, $1,000 deductible -> ($300,000 / $400,000) × $80,000 − $1,000 = $60,000 − $1,000 = $59,000 paid!',
          'ACV Math: A 10-year-old roof with a 25-year useful life costs $25,000 to replace -> Depreciation = 40% ($10,000) -> ACV = $25,000 − $10,000 = $15,000.',
          'Pro Rata Math: Insurer A carries $100,000 and Insurer B carries $300,000 ($400,000 total) on an $80,000 fire -> Insurer A pays ($100k/$400k) × $80k = $20,000; Insurer B pays $60,000.',
        ],
        nonExamples: [
          'Allowing a coinsurance ratio of $450,000 / $400,000 = 1.125 to pay more than the actual $50,000 loss (Indemnity caps ratio at 1.0!).',
          'Collecting $15,000 from your own collision carrier and keeping another $15,000 from the at-fault driver (Subrogation prevents double recovery!).',
        ],
        misconception: 'Candidates often subtract the deductible BEFORE multiplying by the coinsurance ratio or forget to cap the Did/Should ratio at 1.0 when overinsured.',
        dataRows: [
          ['ACV & Coinsurance', 'ACV = RC − Dep | Payout = min(Limit, min(1, Did/Should) × Loss − Ded)', 'Subtracting the deductible before applying the coinsurance fraction'],
          ['Pro Rata & Subrogation', 'Pro Rata = (Limit A / Total Limits) × Loss; Subrogation bars double pay', 'Thinking Subrogation lets an insurer sue its own named insured'],
          ['Tort Negligence (4)', '1. Duty · 2. Breach · 3. Proximate Cause · 4. Damages (all 4 required)', 'Treating Strict Liability (blasting) as requiring proof of negligence'],
        ],
        retrieval: [
          'Compute the payout on a $500,000 building (80% coinsurance) insured for $300,000 with an $80,000 covered fire loss and a $1,000 deductible.',
          'List all four legal elements required to prove Negligence in a casualty liability claim.',
        ],
        transfer: 'Execute Coinsurance = (Did / (Value × Req%)) × Loss − Ded (cap ratio <= 1, cap payout <= Limit), ACV = RC − Dep, Pro Rata = Limit/Total × Loss, Negligence = Duty + Breach + Proximate Cause + Damages.',
        check: {
          prompt: 'A warehouse valued at $500,000 carries $300,000 in property insurance with an 80 percent coinsurance clause and a $1,000 deductible. How much does the insurer pay on an $80,000 partial fire loss?',
          choices: [
            '$59,000',
            '$79,000 full less deductible',
            '$60,000 ignoring deductible',
            '$47,000 double-penalized sum',
          ],
          answerIndex: 0,
          rationale: 'Required coverage is 80% × $500,000 = $400,000; applying (Did/Should) × Loss − Deductible gives ($300,000/$400,000) × $80,000 − $1,000 = $60,000 − $1,000 = $59,000.',
        },
      },
      {
        heading: 'Homeowners Policies (HO-2 through HO-8), Coverages A–F Default Limits & Endorsements',
        keyTerms: ['HO-2 HO-3 HO-4 HO-5 HO-6 HO-8', 'HO-3 open dwelling named contents', 'Coverages A through F', 'B 10% C 50% D 20% defaults', 'homeowners exclusions flood quake'],
        content: 'ISO Homeowners forms package Section I (Property: Coverages A–D) and Section II (Liability: Coverages E–F). Compare forms: HO-2 (Broad—Named Perils on both dwelling and contents); HO-3 (Special—most popular! Open-Peril / All-Risk on Dwelling & Other Structures, Broad Named-Peril on Personal Property); HO-4 (Contents Broad—Renters, no Coverage A/B); HO-5 (Comprehensive—Open-Peril on BOTH Dwelling AND Personal Property!); HO-6 (Unit-Owners—Condominium owners, Coverage A covers interior additions/alterations); HO-8 (Modified—older/historic homes whose replacement cost far exceeds market value; settles at ACV/functional replacement, Basic named perils). Standard HO-3 Section I Default Limits tie to Coverage A (Dwelling): Coverage B (Other Structures—detached garage/fence) = 10% of Cov A; Coverage C (Personal Property—worldwide, off-premises sublimit typically 10% of Cov C or $1,000, special sublimits on cash/jewelry/firearms) = 50% of Cov A; Coverage D (Loss of Use—Additional Living Expense / Fair Rental Value) = 20% of Cov A. Section II Liability defaults: Coverage E (Personal Liability—bodily injury/property damage to others, minimum $100,000); Coverage F (Medical Payments to Others—no-fault goodwill medical coverage for guests, minimum $1,000/person, never covers resident household members!). Standard HO-3 excludes Flood, Earthquake, Ordinance or Law, Wear & Tear, Neglect, War, Nuclear, and Intentional Loss—add Scheduled Personal Property endorsements for high-value jewelry/art or Personal Property Replacement Cost endorsement to upgrade contents from ACV to RC!',
        examples: [
          'HO-3 Default Limits on a $400,000 Coverage A home: Cov B (Other Structures) = $40,000 (10%), Cov C (Personal Property) = $200,000 (50%), Cov D (Loss of Use) = $80,000 (20%).',
          'A detached guest house rented to a non-family tenant is NOT covered under Coverage B unless used strictly as a private garage or endorsed.',
          'A neighbor trips on the insured’s porch steps—Coverage F pays immediate no-fault medical bills up to the per-person limit without proving negligence!',
        ],
        nonExamples: [
          'Expecting an unendorsed HO-3 policy to pay for basement flooding caused by an overflowing river (Flood requires an NFIP or private flood policy!).',
          'Using Coverage F (Medical Payments to Others) to pay the named insured’s own broken ankle suffered while mowing the lawn.',
        ],
        misconception: 'Test-takers regularly confuse HO-3 (Open-Peril Dwelling / Named-Peril Contents) with HO-5 (Open-Peril on BOTH Dwelling and Contents), or mix up HO-4 (Renters) and HO-6 (Condo Unit-Owners).',
        dataRows: [
          ['HO Forms Matrix', 'HO-2 Broad · HO-3 Open/Named · HO-4 Renters · HO-5 Open/Open · HO-6 Condo · HO-8 Historic', 'Assuming HO-3 covers Personal Property on an Open-Peril basis'],
          ['HO-3 Default %', 'Cov B Other Struct = 10% · Cov C Contents = 50% · Cov D Loss of Use = 20% of A', 'Computing Coverage D Loss of Use at 50% instead of 20% of Cov A'],
          ['Section II (E & F)', 'Cov E Personal Liability (fault/defense) · Cov F Med Pay (guests, no-fault)', 'Filing the policyholder’s own ER visit under Coverage F'],
        ],
        retrieval: [
          'For an HO-3 policy with $500,000 Coverage A, calculate the default Coverage B, Coverage C, and Coverage D limits.',
          'How do HO-3 and HO-5 differ in their peril triggers for Personal Property (Coverage C)?',
        ],
        transfer: 'Anchor HO-3 = Open A/B + Named C (B=10%, C=50%, D=20%), HO-4 = Renters, HO-5 = Open Both, HO-6 = Condo, HO-8 = Historic/ACV, E = Liability, F = Guest Med Pay, NO Flood/Quake.',
        check: {
          prompt: 'Under a standard unendorsed HO-3 policy carrying $400,000 in Coverage A (Dwelling), what are the default Coverage B (Other Structures) and Coverage D (Loss of Use) limits?',
          choices: [
            '$40,000 and $80,000',
            '$80,000 and $200,000 limits',
            '$20,000 and $40,000 defaults',
            '$100,000 and $200,000 caps',
          ],
          answerIndex: 0,
          rationale: 'Standard HO-3 defaults set Coverage B (Other Structures) at 10% of Coverage A ($40,000) and Coverage D (Loss of Use) at 20% of Coverage A ($80,000).',
        },
      },
      {
        heading: 'Personal Auto Policy (PAP Parts A–F), Split vs. CSL Limits, UM/UIM & Physical Damage',
        keyTerms: ['PAP Parts A through F', 'split limits 100 300 50', 'combined single limit CSL', 'collision vs OTC comprehensive', 'UM UIM uninsured motorist'],
        content: 'The ISO Personal Auto Policy (PAP) consists of six core parts: Part A (Liability—pays bodily injury and property damage caused to OTHERS, plus Supplementary Payments like defense costs, bail bonds up to $250, appeal bonds, and lost earnings up to $200/day OUTSIDE policy limits!); Part B (Medical Payments—pays reasonable medical/funeral costs for insured and passengers regardless of fault within 3 years); Part C (Uninsured/Underinsured Motorist UM/UIM—protects insured/passengers injured by uninsured, hit-and-run, or underinsured at-fault drivers); Part D (Damage to Your Auto—Collision covers upset/rollover or impact with another vehicle/object; Other-Than-Collision / Comprehensive covers theft, fire, hail, flood, glass breakage, vandalism, falling objects, and CONTACT WITH AN ANIMAL/BIRD!); Part E (Duties After an Accident or Loss—prompt notice, cooperate, police report for hit-and-run/theft, protect damaged auto); Part F (General Provisions—policy territory is U.S., its territories, Puerto Rico, and Canada—NEVER Mexico!). Master Split Limits (e.g., 100/300/50 = $100,000 max Bodily Injury per person / $300,000 max Bodily Injury per accident / $50,000 max Property Damage per accident) versus Combined Single Limit (CSL—one flexible pool, e.g., $300,000 combined for all BI and PD in an accident).',
        examples: [
          'Split-Limit Math (100/300/50): At-fault insured injures 3 strangers ($120,000, $80,000, $60,000) and totals a $65,000 SUV -> BI pays $100k (capped!) + $80k + $60k = $240,000 (within $300k acc cap); PD pays $50,000 (capped!); Total paid = $290,000 (insured owes $35,000 excess!).',
          'Hitting a deer on a highway is covered under Part D Other-Than-Collision (Comprehensive), whereas swerving to miss a deer and smashing into a guardrail is Collision!',
          'Driving an insured U.S. car into Mexico requires purchasing a separate Mexican Tourist Auto policy because PAP Part F excludes Mexico.',
        ],
        nonExamples: [
          'Paying for damage to the insured’s own car under Part A Liability (Part A pays ONLY third parties; own-car damage requires Part D!).',
          'Subtracting legal defense fees from the $100,000 Part A Bodily Injury limit (defense costs are paid IN ADDITION TO policy limits until limits are exhausted by settlement/judgment!).',
        ],
        misconception: 'Examinees constantly misclassify hitting a live animal (deer/bird) as Collision—under the ISO PAP, striking an animal is specifically defined as Other-Than-Collision (Comprehensive), while swerving into a tree is Collision!',
        dataRows: [
          ['Split Limits 100/300/50', '$100k BI per person / $300k BI per accident / $50k PD per accident', 'Paying $120k to one person when per-person cap is $100k'],
          ['Collision vs. OTC', 'Collision = rollover or hitting car/object; OTC = deer, hail, theft, glass, fire', 'Filing a deer strike under Collision instead of Other-Than-Collision'],
          ['PAP Territory & Parts', 'A=Liab · B=Med · C=UM/UIM · D=Own Car · E=Duties · F=US/Canada (NO Mexico)', 'Assuming PAP covers vacations driven across the border into Mexico'],
        ],
        retrieval: [
          'Under 100/300/50 split limits, how much does Part A pay if four strangers suffer $90,000 each in bodily injury and $45,000 in property damage?',
          'Why is hitting a deer covered under Other-Than-Collision while swerving around a deer into a ditch is Collision?',
        ],
        transfer: 'Anchor PAP A-F, Split Limits = Per-Person BI / Per-Acc BI / Per-Acc PD, Defense = outside limits, Deer/Hail/Theft/Glass = OTC, Territory = US/PR/Canada (NO Mexico).',
        check: {
          prompt: 'While driving at dusk, an insured driver strikes a deer crossing the highway, causing $4,800 in front-end damage. Which Personal Auto Policy Part D coverage responds?',
          choices: [
            'Other-than-collision',
            'Collision impact coverage',
            'Part A property liability',
            'Part C uninsured motorist',
          ],
          answerIndex: 0,
          rationale: 'Under the ISO Personal Auto Policy, contact with a bird or animal is explicitly covered as an Other-Than-Collision (Comprehensive) peril rather than Collision.',
        },
      },
      {
        heading: 'Commercial Property, CGL (Occurrence vs. Claims-Made), BOP & Inland Marine',
        keyTerms: ['CGL occurrence vs claims-made', 'retroactive date and ERP tail', 'Businessowners Policy BOP', 'Inland Marine and Equipment Breakdown', 'CGL Coverages A B C'],
        content: 'Commercial Package Policies (CPP) combine Commercial Property, Commercial General Liability (CGL), Inland Marine, Crime, and Equipment Breakdown. Commercial Property uses Basic, Broad, or Special Causes of Loss forms plus Business Income & Extra Expense (reimbursing lost net income + continuing expenses during restoration). Commercial General Liability (CGL) covers three sections: Coverage A (Bodily Injury & Property Damage—Premises/Operations & Products/Completed Operations), Coverage B (Personal & Advertising Injury—libel, slander, false arrest, copyright infringement in ads), and Coverage C (Medical Payments—no-fault goodwill within 1 year). Critically distinguish the two CGL triggers: Occurrence Form covers bodily injury/property damage that OCCURS during the policy period regardless of when the claim is later filed ("long tail" protection!); Claims-Made Form covers claims ONLY IF the injury occurred ON OR AFTER the Retroactive Date AND the claim is FIRST MADE in writing during the policy period (or an Extended Reporting Period / "Tail": Basic ERP automatically adds 60 days to report + 5 years for prior notices, while Supplemental ERP can be bought for an unlimited reporting tail!). A Businessowners Policy (BOP) packages Open-Peril Property, Business Income, and CGL into one streamlined policy exclusively for eligible SMALL-TO-MEDIUM lower-hazard businesses (offices, retail, apartments—never auto dealers, banks, or heavy manufacturing!). Inland Marine insures movable/floating property, goods in transit, and bailee exposures; Equipment Breakdown (formerly Boiler & Machinery) covers sudden mechanical/electrical breakdown and pressure-vessel explosions excluded by standard property forms.',
        examples: [
          'Under a Claims-Made CGL policy with Retroactive Date Jan 1, 2024 and policy period Jan 1, 2025–Jan 1, 2026, a November 2023 injury reported in June 2025 is EXCLUDED (prior to Retroactive Date!).',
          'Under an Occurrence CGL policy active in 2022, a latent 2022 installation injury sued in 2026 is STILL covered by the 2022 policy.',
          'A neighborhood accounting firm qualifies for a turnkey Businessowners Policy (BOP), whereas a large automobile dealership or steel mill requires a Commercial Package Policy (CPP).',
        ],
        nonExamples: [
          'Expecting a standard Commercial Property Special Form to cover a catastrophic chiller motor burnout from electrical arcing (requires Equipment Breakdown!).',
          'Covering a client’s slip-and-fall claim inside a retail store under CGL Coverage B (Personal & Advertising Injury)—physical bodily injury belongs under CGL Coverage A!',
        ],
        misconception: 'Test-takers frequently forget that Claims-Made CGL requires BOTH (1) loss on/after the Retroactive Date AND (2) claim reported during the active policy/ERP period—failing either date bars coverage.',
        dataRows: [
          ['Occurrence vs. Claims-Made', 'Occurrence = loss during term (any report date); Claims-Made = >=Retro & reported', 'Thinking Claims-Made covers pre-retroactive injuries reported today'],
          ['CGL Coverages A-C', 'A=BI/PD (Premises & Products) · B=Personal/Adv Injury · C=Med Pay (1 yr)', 'Placing libel/slander claims under CGL Coverage A instead of B'],
          ['BOP / Inland / Equip', 'BOP = small low-risk package; Inland Marine = transit/floaters; Equip = mechanical', 'Writing a BOP for a large commercial bank or auto manufacturing plant'],
        ],
        retrieval: [
          'What two date conditions must BOTH be satisfied for a Claims-Made CGL policy to respond to a lawsuit?',
          'What type of businesses are eligible for a Businessowners Policy (BOP) compared to a full Commercial Package Policy (CPP)?',
        ],
        transfer: 'Anchor Occurrence = when injury happens, Claims-Made = >=Retroactive Date + Reported in term/ERP tail, CGL A=BI/PD, B=Libel/Adv, C=Med Pay, BOP = small low-hazard package.',
        check: {
          prompt: 'Which Commercial General Liability trigger form responds to an injury that occurred on or after the Retroactive Date solely if the written claim is first reported during the policy period or an Extended Reporting Period?',
          choices: [
            'Claims-made form',
            'Standard occurrence form',
            'Scheduled inland floater',
            'Businessowners broad form',
          ],
          answerIndex: 0,
          rationale: 'A Claims-Made CGL policy requires both that the injury occur on or after the Retroactive Date and that the claim be first made during the active policy term or an Extended Reporting Period (Tail).',
        },
      },
      {
        heading: 'Workers’ Compensation, Commercial Auto, Umbrella (SIR) & NFIP Flood Insurance',
        keyTerms: ['exclusive remedy workers comp', 'WC Part One Part Two EMR', 'Commercial Auto symbols 1 2 7', 'Umbrella drop-down and SIR', 'NFIP 30-day wait 250k 500k'],
        content: 'Workers’ Compensation provides state-mandated NO-FAULT benefits for injuries/occupational diseases arising out of and in the course of employment under the Exclusive Remedy doctrine (workers receive guaranteed medical, disability, rehab, and death benefits in exchange for giving up the right to sue the employer for ordinary workplace negligence). The standard WC policy contains Part One (Workers’ Compensation—statutory medical/indemnity benefits with NO dollar policy limit!) and Part Two (Employers Liability—protects employer against third-party-over suits, consequential bodily injury to a spouse, or dual-capacity claims with set dollar limits, e.g., $100k/$500k/$100k). Premiums scale by payroll per $100 × job class rate × Experience Modification Factor (EMR: 1.00 = industry average; <1.00 = credit for safer history; >1.00 = debit surcharge!). Commercial Auto (Business Auto Coverage Form) designates covered autos by numeric Symbols: Symbol 1 = Any Auto (broadest—liability only!), Symbol 2 = Owned Autos Only, Symbol 7 = Specifically Described Autos, Symbol 8 = Hired Autos, Symbol 9 = Nonowned Autos. Umbrella / Excess Liability policies sit above required underlying limits (e.g., $300k Auto / $1M CGL) to provide high-limit catastrophic excess protection; true Umbrella policies can also "drop down" to cover broader claims excluded by underlying policies subject to a Self-Insured Retention (SIR—the insured’s deductible on drop-down claims!). Finally, Flood is excluded from standard homeowners and commercial property policies; the FEMA National Flood Insurance Program (NFIP) enforces a standard 30-DAY WAITING PERIOD (exempted when required for a federally backed mortgage closing), defines flood as surface water inundating >= 2 acres OR >= 2 properties, and caps Regular Program limits at $250,000 Residential Building / $100,000 Residential Contents and $500,000 Commercial Building / $500,000 Commercial Contents!',
        examples: [
          'Workers’ Comp EMR Math: $500,000 payroll ÷ 100 × $4.00 class rate × 1.20 EMR = $24,000 modified premium ($4,000 debit surcharge for poor prior loss history).',
          'Umbrella SIR Math: A $1,000,000 Umbrella with a $10,000 SIR drops down to cover a $160,000 worldwide libel claim excluded by the underlying Homeowners policy -> Insured pays $10,000 SIR, Umbrella pays $150,000!',
          'NFIP Limit Check: A single-family homeowner buying maximum NFIP Regular Program protection gets $250,000 Building + $100,000 Contents after the 30-day waiting period.',
        ],
        nonExamples: [
          'Allowing an injured employee to collect Workers’ Compensation medical benefits and simultaneously sue their employer for ordinary workplace negligence (Exclusive Remedy bars tort suit!).',
          'Expecting a brand-new voluntary NFIP flood policy purchased 4 days before a hurricane makes landfall to cover storm surge (blocked by the 30-day waiting period!).',
        ],
        misconception: 'Candidates frequently confuse Workers’ Comp Part One (statutory benefits, no policy dollar cap) with Part Two (Employers Liability, capped limits), or forget that an Umbrella Self-Insured Retention (SIR) applies to drop-down claims NOT covered by underlying policies.',
        dataRows: [
          ['Workers’ Comp', 'Exclusive Remedy; Part 1 = Statutory (no cap); Part 2 = Employers Liab; EMR', 'Thinking Part One Workers’ Comp caps medical care at $100,000'],
          ['Auto & Umbrella', 'Symbol 1 = Any Auto; Umbrella excess over underlying OR drop-down minus SIR', 'Applying the SIR instead of underlying limits on a covered auto crash'],
          ['NFIP Flood Caps', '30-day wait (loan exception); Res $250k/$100k · Comm $500k/$500k; 2 acres/props', 'Assuming NFIP pays for a single-house basement pipe burst'],
        ],
        retrieval: [
          'How does Workers’ Compensation Part One differ from Part Two, and what does an EMR of 0.85 indicate?',
          'State the maximum NFIP Regular Program Building and Contents limits for Residential versus Commercial buildings.',
        ],
        transfer: 'Anchor WC = Exclusive Remedy / Part 1 uncapped / Part 2 capped / EMR<1 credit, Auto Symbol 1 = Any Auto, Umbrella = excess + SIR drop-down, NFIP = 30d wait, $250k/$100k Res, $500k/$500k Comm.',
        check: {
          prompt: 'Under the Regular Program of the National Flood Insurance Program (NFIP), what are the maximum building and contents limits available for a single-family residential home?',
          choices: [
            '$250,000 and $100,000',
            '$500,000 and $500,000 caps',
            '$100,000 and $50,000 limits',
            '$350,000 and $250,000 tiers',
          ],
          answerIndex: 0,
          rationale: 'Under the NFIP Regular Program, residential coverage caps at $250,000 for the building and $100,000 for contents (versus $500,000 building / $500,000 contents for non-residential commercial buildings).',
        },
      },
    ],
  },
];

function buildInsuranceDiagrams() {
  return [
    {
      id: 'ins-diag-01-starr-contract-authority',
      title: 'STARR Risk Management, Contract Characteristics & Agency Authority',
      chapterId: 'ins-ch-01',
      unitId: 'ins-d1-principles-law-regulation',
      caption: 'Visual law and regulation chart mapping STARR risk handling, insurance contract doctrines, Express/Implied/Apparent agency authority, and NAIC Unfair Trade Practices.',
      altText: 'Diagram summarizing STARR risk management methods, pure versus speculative risk, contract elements including aleatory and adhesion, Express Implied and Apparent authority, and NAIC Unfair Trade Practices such as twisting, churning, and rebating.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="STARR Risk Management, Contract Law and Agency Authority"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Risk Management (STARR), Contract Law &amp; Agency Regulation</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">STARR &amp; Contract Essentials</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">STARR: Sharing · Transfer · Avoid · Retain · Reduce</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Hazards: Physical · Moral (Fraud) · Morale (Careless)</text><text x="187" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">4 Elements: Agreement · Consideration · Competent · Legal</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Insurable Interest: Life = App · P&amp;C = Time of Loss</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Aleatory · Adhesion (Ambiguity -&gt; Insured) · Unilateral</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Agency Authority &amp; Compliance</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Express (Written) · Implied (Necessary) · Apparent</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fiduciary Duty: Trust Account · Zero Commingling</text><text x="533" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Twisting (New Carrier) vs. Churning (Same Carrier)</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">McCarran-Ferguson · FCRA · GLBA · 18 U.S.C. §1033</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Never Advertise State Guaranty Associations in Sales</text></svg>',
    },
    {
      id: 'ins-diag-02-life-policies-annuities',
      title: 'Life Policy Mechanics, Nonforfeiture/Dividends, Annuities & Tax Rules',
      chapterId: 'ins-ch-02',
      unitId: 'ins-d2-life-annuities',
      caption: 'Visual comparison of Term, Whole, Universal, Variable, and Indexed Life policies alongside Nonforfeiture options, Exclusion Ratio, 1035 Exchanges, and MEC 7-Pay tax rules.',
      altText: 'Diagram contrasting Term, Whole, Universal, Variable, and Indexed Life contracts alongside 2-year incontestability and suicide clauses, Extended Term default nonforfeiture, 31-day group conversion, Exclusion Ratio, 1035 exchange rules, and MEC 7-pay taxation.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Life Insurance Policies, Provisions and Annuity Taxation"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Life Insurance Architecture, Options &amp; Annuity Taxation</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Policies, Riders &amp; Provisions</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Term ($0 CV) · Whole (Fixed) · UL (Flexible A/B)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">VUL (Separate Acct + FINRA) · IUL (Floor/Cap)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">2-Yr Incontestability &amp; Suicide · 31-Day Group Conv.</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Nonforfeiture: Cash · Reduced Paid-Up · Extended Term*</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">*Extended Term is Automatic Default · Per Stirpes = Branch</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Annuities, 1035 &amp; Tax Rules</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Exclusion Ratio = Investment ÷ Expected Return</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pre-Annuitization Withdrawals: LIFO (+10% &lt; 59.5)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IRC §1035: Life-&gt;Annuity OK · Annuity-&gt;Life TAXABLE</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MEC (Fails 7-Pay): DB Tax-Free · Loans LIFO +10%</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">IRC §101: Lump-Sum Life Death Benefits Tax-Free</text></svg>',
    },
    {
      id: 'ins-diag-03-health-medicare-cobra',
      title: 'Health Cost-Sharing, Disability/LTC, Medicare Parts A–D & COBRA Matrix',
      chapterId: 'ins-ch-03',
      unitId: 'ins-d3-accident-health-medicare',
      caption: 'Visual decision guide covering NAIC health grace periods, deductible/coinsurance/OOP math, SSDI/LTC triggers, Medicare Parts A–D penalties, and COBRA 18/29/36-month rules.',
      altText: 'Diagram detailing NAIC 7-10-31 day health grace periods, deductible coinsurance and out-of-pocket max formulas, LTC 2-of-6 ADLs, Medicare Parts A through D with Part B 10 percent per year and Part D 1 percent per month penalties, and COBRA 18 29 and 36 month durations.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Health Provisions, Medicare Parts A-D and COBRA"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Health Provisions, Cost-Sharing, Medicare A–D &amp; COBRA</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Health Plans, DI &amp; Long-Term Care</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Grace: 7d Weekly · 10d Monthly · 31d Other</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">OOP = min(Max, Ded + (Bill - Ded) × Coins%)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ACA Tiers: Bronze 60% · Silver 70% · Gold 80% · Plat 90%</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SSDI: 5-Mo Wait · LTC: 2-of-6 ADLs or Cognitive</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">DI Tax: After-Tax In -&gt; Tax-Free · Employer In -&gt; Taxable</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Medicare A–D, Medigap &amp; COBRA</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">A=Hospital · B=Medical · C=Advantage · D=Rx</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Penalties: Part B +10%/Full Yr · Part D +1%/Mo</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Medigap A–N: 6-Mo OEP w/ Part B (No Part C!)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">COBRA (&gt;=20 Staff): 18 / 29 / 36 Mos · 102% / 150%</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">IEP = 7 Mos (3-1-3) · OEP = Oct 15–Dec 7 · 60d COBRA</text></svg>',
    },
    {
      id: 'ins-diag-04-pc-coinsurance-ho3-auto',
      title: 'P&C Coinsurance Formula, HO-3 Defaults, Auto Split Limits & Commercial Lines',
      chapterId: 'ins-ch-04',
      unitId: 'ins-d4-property-casualty',
      caption: 'Visual P&C quantitative sheet summarizing ACV, Property Coinsurance, HO-3 Coverage A–F defaults, Personal Auto Split Limits, CGL Occurrence/Claims-Made, Workers’ Comp, and NFIP Flood.',
      altText: 'Diagram presenting ACV equals replacement cost minus depreciation, property coinsurance formula did over should times loss minus deductible, HO-3 defaults B 10 percent C 50 percent D 20 percent, PAP 100/300/50 split limits, CGL occurrence versus claims-made, workers compensation exclusive remedy, umbrella SIR, and NFIP flood caps.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="P and C Coinsurance, Homeowners HO-3, Auto and Commercial"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">P&amp;C Valuation, Coinsurance, HO-3, Auto &amp; Commercial Lines</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Personal Lines &amp; Core Formulas</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Coinsurance = (Did ÷ Should) × Loss − Deductible</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ACV = RC − Depreciation · Pro Rata = (A ÷ Total) × Loss</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HO-3 Defaults: B=10% · C=50% · D=20% of Cov A</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PAP Split: 100/300/50 (Person BI / Acc BI / PD)</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Deer Strike = OTC (Comprehensive) · PAP Excludes Mexico</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Commercial, WC, Umbrella &amp; NFIP</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CGL: Occurrence vs. Claims-Made (&gt;=Retro + ERP Tail)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">BOP = Small Biz Package · Auto Symbol 1 = Any Auto</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">WC: Exclusive Remedy · Part 1 Uncapped · EMR 1.00</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Umbrella: Excess Liability + Drop-Down Minus SIR</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">NFIP Flood: 30d Wait · Res $250k/$100k · Comm $500k/$500k</text></svg>',
    },
  ];
}

module.exports = { INSURANCE_CHAPTER_SPECS, buildInsuranceDiagrams };
