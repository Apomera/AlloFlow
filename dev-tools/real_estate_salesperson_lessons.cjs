'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for National Real Estate Salesperson Foundations.

const REAL_ESTATE_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Property Ownership, Land Use Controls & Valuation/Appraisal',
    summary: 'Distinguish real vs. personal property (MARIA), estates and co-ownership forms, encumbrances, PETE land-use powers, legal descriptions, and the three appraisal approaches.',
    sections: [
      {
        heading: 'Real vs. Personal Property (MARIA Fixtures), Estates in Land & Co-Ownership',
        keyTerms: ['MARIA fixture test', 'fee simple absolute', 'life estate', 'joint tenancy PITT', 'tenancy in common'],
        content: 'Real property encompasses land, permanent attachments (improvements and fixtures), subsurface/air rights, and appurtenances; personal property (chattel) is movable and conveys via a bill of sale. Courts apply the MARIA test to decide whether an item is a fixture: Method of attachment, Adaptability to the realty, Relationship of the parties (trade fixtures installed by a commercial tenant remain personal property if removed before lease end), Intention of the installer, and Agreement in writing (the strongest determinant). Freehold estates include Fee Simple Absolute (highest, inheritable ownership), Fee Simple Defeasible (subject to a condition), and Life Estate (measured by a life; reverts to grantor or passes to a remainderman). Co-ownership forms include Tenancy in Common (TIC—unity of possession only, unequal shares allowed, inheritable via will/heirs) and Joint Tenancy (requires four unities PITT: Possession, Interest, Time, Title—carries right of survivorship; selling a share breaks JT for the buyer into TIC). Tenancy by the Entirety adds unity of Person (married couples only).',
        examples: [
          'Trade fixture exception: a restaurant tenant bolts commercial pizza ovens to the floor; they remain personal property and may be removed before lease expiration (repairing damage).',
          'Joint tenancy severance: three equal joint tenants A, B, and C own a parcel; C sells her 1/3 interest to D -> A and B remain joint tenants of 2/3, while D holds 1/3 as a tenant in common.',
          'Life estate pur autre vie: Alice grants Blackacre "to Bob for the life of Carol, then to Dana" -> Bob holds a life estate measured by Carol’s life, and Dana holds a vested remainder.',
        ],
        nonExamples: [
          'Assuming a residential buyer receives freestanding kitchen microwaves without listing them in the purchase contract.',
          'Claiming a joint tenant can leave their share to children by will (right of survivorship supersedes wills!).',
        ],
        misconception: 'Candidates frequently think joint tenancy passes to heirs through a will; right of survivorship transfers a deceased joint tenant’s share automatically to surviving joint tenants outside probate.',
        dataRows: [
          ['MARIA Fixture Test', 'Method, Adaptability, Relationship, Intention, Agreement', 'Ignoring written contract exclusion of a chandelier'],
          ['Joint Tenancy (PITT)', 'Possession, Interest, Time, Title + right of survivorship', 'Allowing a joint tenant to bequeath their share by will'],
          ['Tenancy in Common', 'Unity of possession only; unequal shares; inheritable', 'Assuming TIC requires equal 50/50 ownership shares'],
        ],
        retrieval: [
          'Which single element of the MARIA test controls when buyer and seller disagree over a built-in appliance?',
          'How does selling one owner’s share affect a three-person Joint Tenancy?',
        ],
        transfer: 'Anchor MARIA for fixtures, PITT + survivorship for Joint Tenancy, and inheritable unequal shares for Tenancy in Common.',
        check: {
          prompt: 'Which legal unity is the ONLY one required for two or more owners to hold real property as Tenants in Common?',
          choices: [
            'Possession',
            'Equal fractional interest shares',
            'Simultaneous deed delivery time',
            'Right of automatic survivorship',
          ],
          answerIndex: 0,
          rationale: 'Tenancy in Common requires only unity of possession; co-owners may acquire unequal shares at different times under different deeds and pass shares to heirs.',
        },
      },
      {
        heading: 'Encumbrances: Liens, Easements, Deed Restrictions & Encroachments',
        keyTerms: ['general vs specific lien', 'lien priority', 'easement appurtenant', 'easement in gross', 'encroachment'],
        content: 'An encumbrance is any claim, charge, or liability attaching to real estate that affects its value or title transfer. Financial encumbrances are LIENS: Voluntary (mortgage) vs. Involuntary (tax, judgment, mechanic’s); General (attaches to all real and personal property of the debtor, e.g., IRS income tax or court judgment) vs. Specific (attaches strictly to one parcel, e.g., property tax, mortgage, mechanic’s lien). Lien priority generally follows "first in time, first in right" by recording date—EXCEPT real estate property taxes and special assessments ALWAYS jump to #1 super-priority (and mechanic’s liens often relate back to work start date). Non-financial encumbrances include Easements (Appurtenant = two adjacent parcels, dominant tenement benefits, servient tenement burdened, runs with the land; In Gross = personal/commercial utility right with no dominant parcel), Licenses (revocable personal permission), Deed Restrictions (CC&Rs), and Encroachments (unauthorized physical intrusion like a fence crossing the boundary line, discovered by survey).',
        examples: [
          'Super-priority foreclosure: a delinquent county property tax lien is paid FIRST out of foreclosure proceeds ahead of a first mortgage recorded 10 years earlier.',
          'Appurtenant easement: Lot A’s driveway crosses Lot B to reach the highway; Lot A is the dominant tenement and Lot B is the servient tenement.',
          'Survey discovery: a neighbor’s detached garage extends 18 inches over the lot line -> an unauthorized encroachment, NOT a valid easement.',
        ],
        nonExamples: [
          'Classifying a utility power-line right-of-way as an easement appurtenant (it is a commercial easement in gross).',
          'Treating a federal income-tax judgment lien as a specific lien limited solely to the debtor’s house.',
        ],
        misconception: 'Examinees often confuse an easement by prescription with an encroachment; an encroachment is an unauthorized physical intrusion (detected by survey), whereas a prescriptive easement requires continuous, open, hostile use for the full statutory period.',
        dataRows: [
          ['Lien Priority Rule', 'Property taxes #1 ALWAYS; others by recording date (subordination flips)', 'Paying a 1st mortgage ahead of delinquent county property taxes'],
          ['Appurtenant vs In Gross', 'Appurtenant = 2 parcels (runs w/ land); In Gross = utility/personal', 'Saying a utility pole easement has a dominant neighboring lot'],
          ['Encroachment vs License', 'Encroachment = physical trespass (survey); License = revocable permit', 'Treating a revocable parking permission as a permanent easement'],
        ],
        retrieval: [
          'Which involuntary specific lien ALWAYS takes #1 repayment priority at foreclosure regardless of recording date?',
          'In an easement appurtenant, which parcel holds the benefit and which bears the burden?',
        ],
        transfer: 'Sort encumbrances cleanly: Taxes #1; Specific = 1 parcel, General = all assets; Dominant benefits, Servient serves.',
        check: {
          prompt: 'At a foreclosure auction, which recorded financial claim always holds statutory super-priority ahead of an older first mortgage?',
          choices: [
            'Property taxes',
            'Second home equity line of credit',
            'Unsecured hospital court judgment',
            'Homeowners association special fine',
          ],
          answerIndex: 0,
          rationale: 'Real estate property tax liens and municipal special assessments hold statutory super-priority and are satisfied before any recorded mortgage regardless of date.',
        },
      },
      {
        heading: 'Public & Private Land Use Controls (PETE), Zoning, Variances & CC&Rs',
        keyTerms: ['PETE government powers', 'police power', 'eminent domain condemnation', 'nonconforming use', 'zoning variance'],
        content: 'Government controls private land through four sovereign powers memorized as PETE: Police Power (zoning, building codes, environmental rules—NO compensation required), Eminent Domain (right to take private property for public use via the judicial process of CONDEMNATION with JUST COMPENSATION under the 5th Amendment), Taxation (ad valorem property taxes), and Escheat (property reverts to the state when an owner dies intestate with no heirs). Zoning ordinances regulate land density and use; a Nonconforming Use existed legally BEFORE a new zoning change (grandfathered, but lost if destroyed or abandoned); a Variance permits an exception to physical zoning rules (e.g., setback) due to unique land hardship; a Conditional Use Permit allows a beneficial public use (like a school or church) in a residential zone. Private controls (CC&Rs/deed restrictions) are enforced by neighbors/HOAs via court injunction; when zoning and CC&Rs conflict, the MORE RESTRICTIVE rule governs.',
        examples: [
          'Zoning vs. CC&R conflict: city zoning allows 35-foot-tall roofs while subdivision CC&Rs cap roofs at 25 feet -> the stricter 25-foot CC&R governs!',
          'Police power vs. Eminent domain: downzoning a corner lot from commercial to residential is police power (no pay), whereas taking 20 feet of front yard for a highway widening is eminent domain (just compensation required).',
          'Escheat trigger: sole owner dies without a will (intestate) and exhaustive search finds zero legal heirs -> title escheats to the state.',
        ],
        nonExamples: [
          'Awarding cash compensation every time a city updates residential building-code insulation requirements.',
          'Granting a zoning variance merely because the owner wants higher rental profit rather than proving physical lot hardship.',
        ],
        misconception: 'Candidates frequently confuse Eminent Domain (the constitutional RIGHT of government to take land) with Condemnation (the legal PROCESS used to execute the taking) and Inverse Condemnation (when a landowner sues government for a regulatory taking).',
        dataRows: [
          ['PETE Sovereign Powers', 'Police Power, Eminent Domain, Taxation, Escheat', 'Claiming zoning updates require 5th-Amendment compensation'],
          ['Variance vs Nonconforming', 'Variance = hardship exception; Nonconforming = grandfathered prior use', 'Using a variance to legalize a preexisting corner store'],
          ['Zoning vs. CC&R Conflict', 'Always enforce the MORE RESTRICTIVE lawful control', 'Assuming public zoning automatically cancels stricter CC&Rs'],
        ],
        retrieval: [
          'What is the difference between Eminent Domain and Condemnation?',
          'When municipal zoning allows detached garages but valid subdivision CC&Rs prohibit them, which rule prevails?',
        ],
        transfer: 'Check PETE first (only Eminent Domain pays just compensation), then apply the More Restrictive Rule whenever zoning and CC&Rs clash.',
        check: {
          prompt: 'When a municipal zoning ordinance permits 30-foot structures yet lawful neighborhood CC&Rs cap building height at 22 feet, which standard controls?',
          choices: [
            'The stricter CC&R',
            'The taller municipal zoning cap',
            'Average of both numeric limits',
            'Whichever was enacted most recently',
          ],
          answerIndex: 0,
          rationale: 'Whenever lawful public zoning and private deed restrictions (CC&Rs) conflict, the more restrictive requirement always governs property use.',
        },
      },
      {
        heading: 'Legal Descriptions (Metes & Bounds, Rectangular Survey, Lot & Block) & Area Math',
        keyTerms: ['point of beginning', 'rectangular survey township', 'section 640 acres', 'lot and block plat', '43560 sq ft acre'],
        content: 'Valid deeds and mortgages require an unambiguous legal description—NEVER a street address alone! Three primary systems are tested nationally: (1) Metes and Bounds (oldest system: measures distance [metes] and compass direction [bounds] starting and ALWAYS closing back at a Point of Beginning [POB] using fixed monuments); (2) Rectangular (Government) Survey System (Principal Meridians running north-south and Base Lines running east-west form 6-by-6-mile Townships = 36 square miles = 36 Sections; each Section = 1 sq mile = 640 acres; Section 16 was historically set aside for schools; read compound fractional descriptions BACKWARDS from the section inward!); and (3) Lot and Block (Recorded Plat) system used in modern subdivisions referencing recorded county plat maps. Master exact area constants: 1 Acre = 43,560 sq ft; 1 Mile = 5,280 ft; 1 Section = 640 acres; 1 Township = 36 sections = 23,040 acres.',
        examples: [
          'Rectangular survey math: N 1/2 of the SW 1/4 of the NE 1/4 of Section 12 -> 640 / 4 / 4 / 2 = 20 acres!',
          'Compound "and" trap: S 1/2 of the NW 1/4 AND the NE 1/4 of Section 5 -> (640 / 4 / 2) + (640 / 4) = 80 + 160 = 240 acres!',
          'Acreage conversion: a rectangular commercial lot measuring 220 ft frontage by 396 ft depth = 87,120 sq ft / 43,560 = exactly 2.0 acres.',
        ],
        nonExamples: [
          'Using a street address like "142 Oak Street" as the sole legal description on a recorded general warranty deed.',
          'Stopping a metes-and-bounds survey description without returning to the Point of Beginning (POB).',
        ],
        misconception: 'Test-takers often multiply instead of dividing fractional government survey descriptions or miss the word "and" joining two separate tracts; divide 640 by each denominator within a tract, and ADD separate tracts joined by "and."',
        dataRows: [
          ['Survey Constants', '1 Acre = 43,560 sq ft · 1 Sec = 640 ac · 1 Twp = 36 sec', 'Confusing 5,280 ft/mile with 43,560 sq ft/acre'],
          ['Metes & Bounds', 'Distance + direction; MUST start & finish at POB', 'Leaving an open polygon that never closes back at POB'],
          ['Lot & Block (Plat)', 'References recorded subdivision plat map (modern urban)', 'Assuming street mailing addresses qualify as legal descriptions'],
        ],
        retrieval: [
          'How many acres are contained in the NW 1/4 of the SE 1/4 of Section 14?',
          'Why is a street address insufficient as a legal description on a deed?',
        ],
        transfer: 'Memorize 43,560 / 640 / 36, divide backwards for single tracts, add across "and," and always close Metes & Bounds at POB.',
        check: {
          prompt: 'How many acres are enclosed in the NW 1/4 of the SE 1/4 of Section 8 under the Government Rectangular Survey System?',
          choices: [
            '40 acres',
            '160 acres full quarter parcel',
            '80 acres half quarter section',
            '640 acres entire square mile',
          ],
          answerIndex: 0,
          rationale: 'A standard section equals 640 acres; dividing by 4 (SE 1/4 = 160 acres) and again by 4 (NW 1/4 of SE 1/4) yields exactly 40 acres.',
        },
      },
      {
        heading: 'Appraisal Principles & Three Approaches (Sales Comparison, Cost & Income)',
        keyTerms: ['DUST value elements', 'CBS and CIA adjustments', 'cost approach depreciation', 'gross rent multiplier', 'highest and best use'],
        content: 'Market value is the most probable price in a competitive, arm’s-length transaction. Value requires four elements (DUST): Demand, Utility, Scarcity, and Transferability. Key economic principles include Highest and Best Use (legally permissible, physically possible, financially feasible, maximally productive), Substitution (ceiling set by equally desirable substitute), Conformity, Progression (modest home lifted by nicer neighbors), and Regression (overimproved home pulled down by modest neighbors). Appraisers reconcile three approaches: (1) Sales Comparison Approach (best for single-family homes/vacant land)—ALWAYS adjust the COMPARABLE, NEVER the subject! Use CBS (Comp Better -> Subtract) and CIA (Comp Inferior -> Add); (2) Cost Approach (best for unique/public buildings like schools/churches): Value = Land Value + (Replacement/Reproduction Cost New - Accrued Depreciation [Physical, Functional, External/Economic—external is incurable!]); (3) Income Approach (best for rentals/commercial): GRM = Sale Price / Monthly Gross Rent (residential 1–4 units) and Cap Rate V = NOI / R (commercial).',
        examples: [
          'CBS/CIA rule: Comp sold for $380,000 and has a $15,000 pool the Subject lacks -> Comp Better, Subtract -> $380,000 - $15,000 = $365,000.',
          'Cost Approach math: Land $90,000 + Replacement Cost $300,000 - Straight-Line Depreciation (10/50 yrs = $60,000) = $330,000 indicated value.',
          'External obsolescence: a new highway overpass built beside a suburban home reduces value -> External (Economic) Obsolescence, always INCURABLE.',
        ],
        nonExamples: [
          'Adding or subtracting dollar adjustments directly to the Subject Property instead of adjusting the Comparable sales.',
          'Depreciating raw land under the Cost Approach (land is NEVER depreciated!).',
        ],
        misconception: 'Examinees regularly reverse Sales Comparison adjustments by adjusting the Subject property; ALWAYS adjust the Comparable to make it match the Subject (Comp Better -> Subtract; Comp Inferior -> Add).',
        dataRows: [
          ['Sales Comparison', 'Adjust COMP only: CBS (Comp Better Subtract) / CIA (Inferior Add)', 'Adjusting the subject home instead of comparable sales'],
          ['Cost Approach', 'Land + (Replacement Cost - Depreciation); NEVER depreciate land', 'Applying physical depreciation to the underlying lot value'],
          ['Best Approach Match', 'SFH = Sales Comp · Schools/Churches = Cost · Commercial = Income', 'Using Income Approach for a municipal public library'],
        ],
        retrieval: [
          'Under the Cost Approach, which of the three forms of accrued depreciation is almost always considered incurable?',
          'If a comparable sold for $410,000 and lacks a $12,000 garage that the subject has, what is the adjusted comp price?',
        ],
        transfer: 'Match property type to approach (Home=Sales, Special=Cost, Commercial=Income), adjust COMPS only (CBS/CIA), and never depreciate land.',
        check: {
          prompt: 'In the Sales Comparison Approach, if a comparable property has an upgraded $14,000 kitchen that the subject home lacks, what adjustment must the appraiser make?',
          choices: [
            'Subtract $14,000 from comp',
            'Add $14,000 directly to the subject',
            'Add $14,000 onto the comparable',
            'Subtract $14,000 from the subject',
          ],
          answerIndex: 0,
          rationale: 'Appraisers always adjust the comparable—never the subject; because the comparable is superior (CBS: Comp Better, Subtract), subtract $14,000 from the comparable.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Financing, Lending Regulations & Real Estate Math',
    summary: 'Master promissory notes, mortgage clauses, conventional/FHA/VA loans, TILA/RESPA/TRID rules, LTV/points/amortization math, commissions, seller net, and closing prorations.',
    sections: [
      {
        heading: 'Promissory Notes, Mortgages vs. Deeds of Trust & Key Mortgage Clauses',
        keyTerms: ['promissory note', 'hypothecation', 'deed of trust trustee', 'alienation due-on-sale', 'defeasance clause'],
        content: 'Real estate financing pairs two instruments: (1) the Promissory Note (the borrower’s personal IOU promise to repay) and (2) the Security Instrument pledging the property as collateral without giving up possession (Hypothecation). In Lien Theory states, a Mortgage gives the borrower (mortgagor) legal title and the lender (mortgagee) a lien, requiring judicial foreclosure. In Title Theory states, a Deed of Trust involves three parties: Trustor (borrower), Beneficiary (lender), and neutral Trustee (holds naked legal title with power-of-sale for faster nonjudicial foreclosure). Know the core mortgage clauses: Acceleration (entire balance due immediately upon default), Alienation / Due-on-Sale (prevents unauthorized loan assumption upon transfer), Defeasance (voids the lien and requires satisfaction/reconveyance once paid in full), Subordination (existing lender agrees to drop to a lower lien priority), and Prepayment Penalty (barred on FHA/VA loans).',
        examples: [
          'Mortgagor vs. Mortgagee: the borrower GIVES the mortgage (Mortgagor = borrower), while the bank RECEIVES the mortgage (Mortgagee = lender).',
          'Deed of Trust payoff: once the trustor pays off the final installment, the trustee executes a Deed of Reconveyance releasing title back to the borrower.',
          'Subordination example: a landowner with a seller-carryback lot loan subordinates to a bank construction loan so the construction lender holds first-lien priority.',
        ],
        nonExamples: [
          'Calling the lending bank the "mortgagor" (the bank is the mortgagee; borrower is mortgagor!).',
          'Confusing an Acceleration Clause (triggered by payment default) with an Alienation Clause (triggered by selling/transferring title).',
        ],
        misconception: 'Almost every student mixes up Mortgagor vs. Mortgagee and Acceleration vs. Alienation at first; anchor "-OR = Borrower gives pledge, -EE = Lender receives pledge," Acceleration = Default, Alienation = Sale/Transfer.',
        dataRows: [
          ['2-Party vs 3-Party', 'Mortgage (Mortgagor/Mortgagee) · Deed of Trust (Trustor/Benef/Trustee)', 'Swapping mortgagor (borrower) with mortgagee (lender)'],
          ['Acceleration vs Alienation', 'Acceleration = default calls note · Alienation = sale calls note', 'Applying due-on-sale to a missed monthly payment'],
          ['Defeasance & Reconveyance', 'Releases mortgage lien (satisfaction) or trust deed (reconveyance)', 'Leaving a paid-off mortgage clouding public county records'],
        ],
        retrieval: [
          'Who are the three named parties on a Deed of Trust, and which party conducts a nonjudicial foreclosure sale?',
          'Which mortgage clause prevents a buyer from assuming the seller’s low-rate loan without lender consent?',
        ],
        transfer: 'Remember -OR gives (Borrower), -EE receives (Lender); Acceleration = Default, Alienation = Sale, Defeasance = Payoff release.',
        check: {
          prompt: 'Which security-instrument clause entitles a lender to demand immediate full loan repayment specifically when the borrower transfers title to a new buyer?',
          choices: [
            'Alienation clause',
            'Defeasance payoff release clause',
            'Subordination priority shift clause',
            'Habendum deed granting clause',
          ],
          answerIndex: 0,
          rationale: 'An alienation (due-on-sale) clause triggers full balance payoff when the borrower sells or transfers title, preventing unauthorized loan assumption.',
        },
      },
      {
        heading: 'Loan Types (Conventional/PMI, FHA, VA, ARM, Reverse) & Secondary Market',
        keyTerms: ['conventional PMI 80% LTV', 'FHA insured MIP', 'VA guaranteed CRV', 'secondary market Fannie Mae', 'blanket and package loans'],
        content: 'Primary lenders originate loans directly to borrowers; the Secondary Mortgage Market (Fannie Mae, Freddie Mac, Ginnie Mae) buys loans/pools mortgage-backed securities to replenish lender liquidity. Compare core loan types: Conventional loans are NOT government-backed—loans above 80% LTV require Private Mortgage Insurance (PMI; borrower may request cancellation at 80% LTV and automatic termination occurs at 78% of original value under HPA). FHA loans are INSURED by HUD/FHA (not lent by FHA!), allow as little as 3.5% down, and require upfront + annual Mortgage Insurance Premium (MIP). VA loans are GUARANTEED by the VA for eligible veterans, allow 0% down with no PMI (funding fee applies), and require a Certificate of Reasonable Value (CRV). Specialized loans: ARM (rate = Index + fixed Margin, subject to periodic/lifetime Caps), Blanket Mortgage (covers multiple parcels with a Partial Release Clause), Package Mortgage (includes real + personal property), and HECM Reverse Mortgage (age 62+ homeowners tap equity with no monthly payment until sale/move/death).',
        examples: [
          'FHA vs. VA verb trap: FHA INSURES approved lender loans (3.5% down + MIP), whereas VA GUARANTEES lender loans (0% down + CRV, zero PMI).',
          'HPA PMI termination: on a $400,000 purchase, PMI cancels automatically when scheduled principal reaches 78% LTV ($312,000 balance).',
          'Blanket mortgage release: a subdivision developer uses a blanket loan with a partial release clause to sell off individual lots free of the master lien.',
        ],
        nonExamples: [
          'Stating that the FHA or VA directly originates and funds residential mortgages from federal branch offices.',
          'Confusing Ginnie Mae (government-owned guarantor of FHA/VA pools) with a primary retail savings bank.',
        ],
        misconception: 'Candidates often think FHA lends money directly or that PMI protects the borrower; FHA INSURES private lenders, and PMI protects the LENDER against borrower default—never the homeowner.',
        dataRows: [
          ['Conventional vs FHA vs VA', 'Conv: >80% PMI · FHA: Insured 3.5% MIP · VA: Guaranteed 0% CRV', 'Saying FHA lends money directly or VA charges monthly PMI'],
          ['Secondary Market', 'Fannie Mae, Freddie Mac, Ginnie Mae buy loans for liquidity', 'Thinking Fannie Mae originates retail home mortgages directly'],
          ['Specialty Mortgages', 'Blanket (multi-lot + partial release) · Package (real + personal)', 'Confusing a wraparound mortgage with a blanket subdivision loan'],
        ],
        retrieval: [
          'At what exact LTV percentage of original value must a lender automatically terminate PMI on a current conventional loan?',
          'Which clause must a developer include inside a Blanket Mortgage to convey individual finished subdivision lots?',
        ],
        transfer: 'Anchor FHA = Insured (3.5% + MIP), VA = Guaranteed (0% + CRV), Conv >80% = PMI (auto-drops at 78%), Secondary Market = liquidity.',
        check: {
          prompt: 'Under the federal Homeowners Protection Act, at what exact scheduled loan-to-value ratio of original property value must a lender automatically terminate PMI?',
          choices: [
            '78% LTV',
            '80% LTV upon initial request',
            '90% LTV after two full years',
            '50% LTV halfway through term',
          ],
          answerIndex: 0,
          rationale: 'While borrowers may request PMI cancellation at 80% LTV, the Homeowners Protection Act mandates automatic PMI termination when scheduled principal hits 78% LTV.',
        },
      },
      {
        heading: 'Federal Lending Compliance: TILA/Reg Z, RESPA, TRID, ECOA & MAP Rule',
        keyTerms: ['TILA Regulation Z', 'trigger terms APR', 'TRID 3-day LE and CD', 'RESPA Section 8 kickbacks', 'ECOA protected classes'],
        content: 'Five federal statutes govern residential lending disclosures and fairness: (1) TILA / Regulation Z enforces truthful credit-cost disclosure via Annual Percentage Rate (APR = true cost including interest + finance fees); mentioning any specific "trigger term" (down payment %, monthly payment, number of payments, or finance charge—NOT merely "low down payment" or APR alone!) requires disclosing ALL key credit terms; grants a 3-business-day Right of Rescission on owner-occupied REFINANCES/HELOCs (NEVER on home purchase loans!). (2) RESPA (Reg X) governs federally related 1–4 unit loans, bans unearned referral kickbacks/fee-splitting (Section 8), caps escrow cushions at 2 months, and prohibits sellers from mandating a specific title company (Section 9). (3) TRID combines TILA + RESPA disclosures: Loan Estimate (LE) within 3 business days of application, and Closing Disclosure (CD) received at least 3 business days BEFORE consummation. (4) ECOA (Reg B) bans credit discrimination based on race, color, religion, national origin, sex, marital status, age, or public assistance income. (5) FTC MAP Rule (Reg N) bans deceptive mortgage advertising claims.',
        examples: [
          'TILA trigger-term trap: advertising "4.9% APR available" triggers NO extra disclosures, whereas advertising "Only $1,650/month!" triggers full repayment disclosure.',
          'Right of Rescission trap: TILA’s 3-business-day right of rescission applies to refinancing a primary residence—NOT to purchasing a home!',
          'RESPA Section 8 violation: a title company pays a real estate agent $250 per closed buyer referral -> illegal unearned kickback under RESPA.',
        ],
        nonExamples: [
          'Telling a homebuyer they automatically have 3 days after closing a purchase mortgage to cancel under TILA.',
          'Allowing a seller to condition a purchase contract on the buyer paying for the seller’s preferred title insurance company (RESPA Section 9 violation!).',
        ],
        misconception: 'Examinees frequently claim TILA gives homebuyers a 3-day cooling-off cancellation window after buying a house; the TILA 3-day rescission right applies ONLY to refinances/equity loans on a primary residence—never purchase mortgages.',
        dataRows: [
          ['TRID Timelines', 'Loan Estimate <= 3 bus. days post-app · CD >= 3 bus. days pre-close', 'Sending the Closing Disclosure on the morning of settlement'],
          ['TILA Reg Z Rules', 'APR discloses total cost; 3-day rescission = REFI ONLY (not purchase)', 'Applying TILA 3-day rescission to a residential purchase loan'],
          ['RESPA Sec 8 & 9', 'Bans referral kickbacks; 2-mo escrow cushion; no forced title co.', 'Accepting a referral bonus from a mortgage broker or title firm'],
        ],
        retrieval: [
          'What exact two 3-business-day delivery timelines does TRID impose on Loan Estimates and Closing Disclosures?',
          'Which credit-related protected classes appear in ECOA that are NOT part of the 7 Federal Fair Housing classes?',
        ],
        transfer: 'Anchor TRID = 3-day LE / 3-day CD; TILA Rescission = Refi only; RESPA = No kickbacks + 2-mo escrow; ECOA adds Age, Marital Status, Public Assistance.',
        check: {
          prompt: 'Under federal TRID rules, how many business days BEFORE loan consummation must the borrower receive the Closing Disclosure (CD)?',
          choices: [
            '3 business days',
            '10 calendar days before appraisal',
            '1 business day prior to signing',
            '7 calendar days post-application',
          ],
          answerIndex: 0,
          rationale: 'TRID requires lenders to deliver the Closing Disclosure at least 3 business days before consummation so borrowers can compare final costs against the Loan Estimate.',
        },
      },
      {
        heading: 'Financing & Amortization Math: LTV, Points, DTI & Monthly P&I Splits',
        keyTerms: ['LTV lower of price or appraisal', 'discount point 1% of loan', 'monthly interest balance', 'principal reduction', 'front and back DTI'],
        content: 'Real estate financing math follows strict definitions: (1) Loan-to-Value (LTV) is ALWAYS calculated on the LOWER of the purchase price or appraised value! If a buyer agrees to pay $400,000 for a house that appraises at $380,000 on an 80% LTV loan, max loan = 0.80 × $380,000 = $304,000, so buyer’s cash down payment = $400,000 - $304,000 = $96,000! (2) Discount Points equal 1% of the LOAN AMOUNT (never the sale price!); each point typically lowers the interest rate by ~1/8% (0.125%). (3) Monthly Amortization P&I split: Month 1 Interest = (Loan Balance × Annual Rate) / 12; Month 1 Principal = Monthly P&I Payment - Month 1 Interest; New Balance = Old Balance - Month 1 Principal (repeat for Month 2!). (4) Qualifying Debt-to-Income (DTI): Front-End (Housing) Ratio = Monthly PITI / Gross Monthly Income (classic conventional guide ~28%); Back-End (Total Debt) Ratio = (PITI + recurring monthly debts) / Gross Monthly Income (~36%).',
        examples: [
          'LTV lower-of-two trap: $400,000 contract price, $380,000 appraisal, 80% LTV -> max loan = $304,000; down payment = $96,000 (not $80,000!).',
          'Discount points: 2.5 discount points on a $320,000 loan = 0.025 × $320,000 = $8,000 paid at closing.',
          'Amortization Month 1: $300,000 loan at 6% with $1,798.65 P&I -> Interest = ($300,000 × 0.06) / 12 = $1,500; Principal = $298.65; New Balance = $299,701.35.',
        ],
        nonExamples: [
          'Computing discount points as 1% of the contract sales price instead of 1% of the borrowed loan amount.',
          'Multiplying 80% LTV by the higher purchase price when the appraisal comes in lower.',
        ],
        misconception: 'The #1 financing math trap is calculating discount points or LTV off the sales price when the appraisal is lower; LTV uses LOWER of price/appraisal, and points ALWAYS apply to the LOAN amount.',
        dataRows: [
          ['LTV Base Rule', 'Loan = LTV% × LOWER of (Purchase Price, Appraised Value)', 'Applying LTV to contract price when appraisal is lower'],
          ['Discount Points', '1 Point = 1% of LOAN amount (reduces rate ~0.125%/pt)', 'Calculating points as a percentage of total sale price'],
          ['Amortization Math', 'Month Int = (Bal × Rate)/12 · Prin = P&I - Int · New Bal = Bal - Prin', 'Using the original balance again in Month 2 interest'],
        ],
        retrieval: [
          'On a $280,000 loan with 1.5 discount points, what exact dollar amount is charged for points?',
          'If Month 1 interest on a $300,000 loan at 6% is $1,500 and P&I is $1,798.65, what is the balance entering Month 2?',
        ],
        transfer: 'Lock in three rules: LTV = Lower of Price/Appraisal; Points = % of Loan; Monthly Interest = (Current Balance × Rate) / 12.',
        check: {
          prompt: 'A home has a contract price of $400,000 yet appraises for $380,000. On an 80% LTV mortgage, what is the maximum loan the lender will fund?',
          choices: [
            '$304,000',
            '$320,000 based on contract price',
            '$312,000 average of both figures',
            '$380,000 full appraised valuation',
          ],
          answerIndex: 0,
          rationale: 'Lenders compute LTV using the LOWER of purchase price or appraised value: 80% × $380,000 = $304,000 maximum loan.',
        },
      },
      {
        heading: 'Commissions, Seller Net-to-Close, Transfer Taxes & 360/365-Day Prorations',
        keyTerms: ['commission split', 'seller net-to-close formula', 'statutory 360-day year', 'actual 365-day year', 'debit and credit closing'],
        content: 'Closing-statement math accounts for a major share of national real estate exams: (1) Commission Splits: multiply Sale Price × Total Commission Rate × Brokerage Split × Agent Split (always paid to the BROKER first, never directly to a salesperson!). (2) Seller Net-to-Close: when a seller demands an exact net figure after a percentage commission and fixed closing/payoff costs, NEVER multiply desired net by (1 + rate)! Instead, divide by (1 - Commission Rate): Required Sale Price = (Desired Net + Fixed Costs) / (1 - Commission Rate). (3) Closing Prorations divide ongoing expenses (taxes, HOA dues, rent, interest) fairly as of settlement day (check whether exam specifies Statutory/Banker’s 360-day year [30 days/month] or Actual 365-day calendar year, and whether seller owns closing day). Remember Debit/Credit polarity: Paid in ARREARS (e.g., unpaid property taxes for seller’s ownership days) = Debit Seller, Credit Buyer; Paid in ADVANCE (e.g., seller prepaid annual taxes or collected full month’s rent) = prorated unearned portion shifts appropriately (prepaid tax -> Credit Seller, Debit Buyer; collected rent -> Debit Seller, Credit Buyer!).',
        examples: [
          'Seller Net math: Seller wants $380,000 net after $0 fixed costs and 5% commission -> $380,000 / (1 - 0.05) = $380,000 / 0.95 = $400,000 sale price!',
          '360-day tax proration in arrears: annual tax $3,600 ($10/day), closing April 15 (seller owns closing day = 3×30 + 15 = 105 days) -> $1,050 Debit Seller / Credit Buyer.',
          'Collected rent proration: tenant already paid $2,400 for 30-day month; closing on day 12 (buyer owns remaining 18 days) -> ($2,400 / 30) × 18 = $1,440 Debit Seller / Credit Buyer.',
        ],
        nonExamples: [
          'Multiplying $282,000 desired seller net by 1.06 ($298,920) instead of dividing by 0.94 ($300,000).',
          'Crediting the seller for unpaid accrued property taxes owed in arrears (unpaid arrears are a DEBIT to Seller, CREDIT to Buyer!).',
        ],
        misconception: 'The single biggest seller-net mistake is multiplying desired net by (1 + commission%); because commission is taken off the FINAL sale price, always divide (Desired Net + Fixed Costs) by (1 - Commission%).',
        dataRows: [
          ['Seller Net Formula', 'Sale Price = (Desired Net + Fixed Costs) / (1 - Comm Rate)', 'Multiplying Desired Net by (1 + Comm Rate)'],
          ['Arrears Proration', 'Unpaid accrued taxes -> Debit Seller, Credit Buyer', 'Crediting seller for unpaid taxes covering seller’s own days'],
          ['Advance Proration', 'Prepaid taxes -> Credit Seller, Debit Buyer; Rent -> Debit Seller', 'Forgetting collected rent goes to buyer for post-closing days'],
        ],
        retrieval: [
          'If a seller wants $282,000 net after a 6% brokerage commission and zero other costs, what exact sale price is required?',
          'On a closing statement, how are unpaid county property taxes accrued in arrears entered for seller and buyer?',
        ],
        transfer: 'Divide by (1 - Comm%) for Seller Net, verify 360 vs 365 day basis, and check Arrears (Debit Seller) vs Prepaid (Credit Seller).',
        check: {
          prompt: 'A seller must net exactly $282,000 after paying a 6% brokerage commission and zero other closing fees. What exact minimum sale price is required?',
          choices: [
            '$300,000',
            '$298,920 multiplying net by 1.06',
            '$295,000 adding fixed flat dollars',
            '$310,000 dividing by ninety percent',
          ],
          answerIndex: 0,
          rationale: 'Divide desired net by (1 - commission rate): $282,000 / (1 - 0.06) = $282,000 / 0.94 = $300,000 (6% of $300,000 is $18,000, leaving exactly $282,000).',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Agency Law, Fiduciary Duties, Fair Housing & Ethics',
    summary: 'Apply agency creation and termination, OLD CAR fiduciary duties, listing/buyer agreements, Federal Fair Housing protected classes, environmental disclosures, and antitrust compliance.',
    sections: [
      {
        heading: 'Agency Creation, Types (Single, Dual, Designated) & Termination',
        keyTerms: ['express vs implied agency', 'universal general special agent', 'disclosed dual agency', 'designated agency', 'agency termination'],
        content: 'Under the law of agency, a Principal (Client) authorizes an Agent (the BROKER—salespersons are subagents of their broker!) to represent them in dealings with Third Parties (Customers). Agency is created by Express Agreement (written/oral), Implied conduct, Ratification (after-the-fact approval), or Estoppel—NEVER solely by who pays the commission! Scope of authority: Universal Agent (all affairs, broad power of attorney), General Agent (ongoing business, e.g., property manager or salesperson working for broker), and Special Agent (one specific transaction—standard real estate listing/buyer broker, with NO authority to bind the client to a sale!). Types include Single Agency (one side only), Disclosed Dual Agency (one broker represents both buyer and seller—LEGAL ONLY with informed written consent from BOTH parties; undisclosed dual agency is illegal!), Designated Agency (broker assigns separate agents in the same firm to buyer and seller), and Transaction Broker (non-agency facilitator). Agency terminates by fulfillment, expiration, mutual agreement, revocation/renunciation (may incur damages), death/incapacity of either principal or broker, bankruptcy, or destruction of the property.',
        examples: [
          'Special agent boundary: a listing broker is a SPECIAL agent authorized to find a ready, willing, and able buyer—NOT to sign the purchase contract on the seller’s behalf.',
          'Payment myth: if the seller pays the buyer’s brokerage fee at closing, the buyer’s broker STILL owes full fiduciary duty to the buyer—compensation does NOT create agency!',
          'Death termination: if the listing BROKER dies (or the seller dies), the listing agreement terminates automatically by operation of law (death of an individual salesperson does NOT terminate the brokerage’s listing!).',
        ],
        nonExamples: [
          'Assuming a listing terminates automatically if the individual listing salesperson leaves the firm or passes away (the contract belongs to the BROKER!).',
          'Practicing dual agency silently without informed written consent from both buyer and seller.',
        ],
        misconception: 'Test-takers constantly miss the broker-vs-salesperson distinction: listing and buyer agency contracts belong to the BROKERAGE, so a salesperson’s departure does NOT cancel the listing, whereas the broker’s death or license revocation DOES.',
        dataRows: [
          ['Agent Authority Tiers', 'Special = 1 sale (listing) · General = ongoing (prop mgr) · Universal', 'Calling a residential listing agent a universal agent'],
          ['Dual vs Designated', 'Dual = 1 firm both sides (written consent req!) · Designated = split', 'Practicing dual agency without written informed consent'],
          ['Payment vs Agency', 'Compensation NEVER determines who the agent represents', 'Assuming seller-paid co-op fee makes buyer agent a seller subagent'],
        ],
        retrieval: [
          'Why is a residential listing broker classified as a Special Agent rather than a General Agent?',
          'Does the death of an individual listing salesperson automatically terminate the seller’s listing contract?',
        ],
        transfer: 'Remember: Broker holds the listing (not salesperson), Compensation ≠ Agency, and Dual Agency demands informed WRITTEN consent from both sides.',
        check: {
          prompt: 'Which classification of agency authority applies to a real estate broker hired under a listing agreement to market and sell one specific residence?',
          choices: [
            'Special agent',
            'Universal agent with full power',
            'General agent running all business',
            'Ostensible non-fiduciary witness',
          ],
          answerIndex: 0,
          rationale: 'A listing broker is a special agent authorized for a single specific transaction (finding a ready, willing, and able buyer) without authority to bind the client.',
        },
      },
      {
        heading: 'Fiduciary Duties (OLD CAR), Customer Duties & Material Fact Disclosures',
        keyTerms: ['OLD CAR fiduciary duties', 'customer honesty and fairness', 'material latent defect', 'misrepresentation vs puffing', 'confidentiality survival'],
        content: 'An agent owes a CLIENT six strict fiduciary duties memorized as OLD CAR: Obedience (lawful instructions ONLY—never obey an illegal fair-housing directive!), Loyalty (put client’s interest above all others, including the agent’s own commission), Disclosure (disclose ALL material facts, offers, and relationships to client), Confidentiality (protect client’s motivation, minimum price, or financial distress—survives termination of agency!), Accounting (safeguard all earnest money/funds promptly without commingling or conversion), and Reasonable Skill & Care. To a non-represented CUSTOMER (third party), an agent still owes Honesty, Fairness, and Disclosure of Known Material Defects (especially LATENT defects not discoverable by ordinary inspection—such as a hidden cracked foundation or leaking roof). Distinguish Puffing (harmless sales exaggeration like "best view in town"), Negligent Misrepresentation (careless false statement), Fraud (intentional deceit), and Stigmatized Properties (most states do not treat prior deaths/crimes as material physical defects).',
        examples: [
          'Lawful obedience limit: seller instructs broker not to show the house to families with children -> broker MUST REFUSE because obedience covers LAWFUL instructions only!',
          'Confidentiality survival: after a listing expires without selling, the former listing agent may NEVER tell a new buyer that the seller would accept $30,000 below asking.',
          'Latent defect duty: even when representing ONLY the seller, the agent MUST disclose a known hidden septic-system failure to an unrepresented buyer.',
        ],
        nonExamples: [
          'Hiding a known basement flooding history from a buyer customer under the excuse of "loyalty to the seller."',
          'Treating "this kitchen is the coziest in the county" as actionable fraud (it is subjective puffing!).',
        ],
        misconception: 'Examinees sometimes think loyalty/confidentiality to a seller allows concealing a known material physical defect from the buyer; material physical defects MUST ALWAYS be disclosed to all parties regardless of agency.',
        dataRows: [
          ['OLD CAR (Client)', 'Obedience (lawful), Loyalty, Disclosure, Confidentiality, Accounting, Care', 'Obeying an unlawful seller instruction to hide roof leaks'],
          ['Customer Duties', 'Honesty, fair dealing, and disclosure of known material/latent defects', 'Withholding a known foundation crack from an unrepresented buyer'],
          ['Puffing vs Fraud', 'Puffing = obvious opinion · Misrep/Fraud = false statement of fact', 'Calling "coziest porch in town" intentional legal fraud'],
        ],
        retrieval: [
          'Which fiduciary duty continues indefinitely even AFTER an agency relationship expires or closes?',
          'How does a latent physical defect differ from subjective puffing during property marketing?',
        ],
        transfer: 'Run OLD CAR for clients (lawful only; confidentiality never dies), and ALWAYS disclose known latent physical defects to everyone.',
        check: {
          prompt: 'Which fiduciary duty owed to a former client survives indefinitely even after a listing agreement expires or closes?',
          choices: [
            'Confidentiality',
            'Active daily marketing obedience',
            'Ongoing open-house presentation',
            'Exclusive brokerage representation',
          ],
          answerIndex: 0,
          rationale: 'Confidentiality of a client’s private motivation, finances, or pricing floor survives termination of the agency relationship indefinitely unless waived or required by law.',
        },
      },
      {
        heading: 'Listing & Buyer-Representation Agreements & Procuring Cause',
        keyTerms: ['exclusive right to sell', 'exclusive agency', 'open listing', 'net listing', 'procuring cause'],
        content: 'Know the four classic listing agreements: (1) Exclusive Right-to-Sell (strongest broker protection—broker earns commission NO MATTER WHO sells the home during the term, even the owner!); (2) Exclusive Agency (one designated broker, YET the seller reserves the right to sell personally without owing commission); (3) Open Listing (non-exclusive unilateral contract—seller may hire multiple brokers, paying ONLY the single broker who is the PROCURING CAUSE of the sale, or none if owner sells); and (4) Net Listing (seller sets a minimum net and broker keeps everything above it—illegal in most states and heavily discouraged everywhere due to severe conflict of interest!). Every exclusive listing MUST contain a definite termination date (no automatic rollover renewals!) and may include a Protection (Safety/Holdover) Clause protecting the broker’s commission for a set window after expiration if a buyer introduced during the listing later buys directly (void if seller relists with another broker!). Buyer-Representation Agreements mirror listing forms (Exclusive Buyer Agency vs. Open Buyer Agency).',
        examples: [
          'Exclusive Right-to-Sell vs. Exclusive Agency: seller sells the house to her cousin while listed -> owes commission under Exclusive Right-to-Sell, owes $0 under Exclusive Agency!',
          'Protection clause exception: listing expires May 31 with a 60-day safety clause; seller signs a new exclusive listing with Broker B on June 2 -> original safety clause is extinguished so seller never pays double commission.',
          'Net listing danger: seller wants $300,000 net; broker knows home is worth $380,000 -> extreme conflict of interest banned in most jurisdictions.',
        ],
        nonExamples: [
          'Signing an exclusive listing agreement with an open-ended "automatically renews until sold" expiration clause.',
          'Allowing two open-listing brokers to split commission automatically when only one was the unbroken procuring cause.',
        ],
        misconception: 'Candidates frequently confuse Exclusive Right-to-Sell and Exclusive Agency; in BOTH only ONE broker is hired, but Exclusive AGENCY lets the OWNER sell commission-free, whereas Exclusive RIGHT-TO-SELL pays the broker even if the owner finds the buyer.',
        dataRows: [
          ['Exclusive Right-to-Sell', '1 broker; broker paid even if OWNER finds buyer', 'Thinking owner pays $0 if owner finds buyer personally'],
          ['Exclusive Agency', '1 broker; owner pays $0 ONLY if owner sells personally', 'Confusing Exclusive Agency with non-exclusive Open Listing'],
          ['Open & Net Listings', 'Open = procuring cause wins · Net = illegal/conflict in most states', 'Assuming Net Listings are standard preferred residential forms'],
        ],
        retrieval: [
          'Under which exact exclusive listing agreement can a homeowner sell the property personally without owing brokerage commission?',
          'What event immediately voids a former listing broker’s post-expiration protection (safety) clause?',
        ],
        transfer: 'Contrast the 3 legal listings cleanly: Right-to-Sell = Broker always paid; Exclusive Agency = Owner exempt; Open = Procuring cause only.',
        check: {
          prompt: 'Under which brokerage agreement does a homeowner retain the right to sell personally without owing commission, while authorizing only one brokerage to market the home?',
          choices: [
            'Exclusive agency',
            'Exclusive right-to-sell contract',
            'Illegal open-ended net agreement',
            'Unilateral multiple-broker open form',
          ],
          answerIndex: 0,
          rationale: 'An exclusive agency listing appoints a single broker yet allows the owner to sell the property independently without paying a commission.',
        },
      },
      {
        heading: 'Federal Fair Housing Act, Civil Rights Act of 1866 & ADA Compliance',
        keyTerms: ['7 protected classes', 'steering blockbusting redlining', 'Civil Rights Act 1866', 'Mrs Murphy exemption', 'ADA Title III'],
        content: 'The Federal Fair Housing Act (Title VIII of the Civil Rights Act of 1968, amended 1974 & 1988) prohibits housing discrimination based on SEVEN protected classes (FRESh CoRN / CRaSH NF): Race, Color, Religion, National Origin, Sex (1974), Disability/Handicap (1988), and Familial Status (1988—households with children under 18 or pregnant persons; exempts qualified 55+/62+ senior housing). Prohibited practices include Steering (channeling buyers to/away from neighborhoods based on protected traits), Blockbusting / Panic Peddling (inducing panic selling by claiming protected groups are moving in), Redlining (lenders/insurers refusing loans/coverage in specific geographic zones), and discriminatory advertising. Narrow Fair Housing exemptions (single-family owner selling FSBO without broker/discriminatory ads, or owner-occupied 1–4 unit "Mrs. Murphy" building without broker/discriminatory ads) NEVER apply if a real estate licensee or discriminatory ad is used—and the Civil Rights Act of 1866 (Jones v. Alfred H. Mayer Co., 1968) prohibits RACIAL discrimination in ALL property transactions with ZERO exemptions! The ADA (Title III) mandates reasonable accessibility in public accommodations and commercial facilities.',
        examples: [
          'Zero-exemption 1866 rule: an owner living in a 2-unit duplex refuses to rent to a Black applicant without using a broker -> VIOLATES the Civil Rights Act of 1866 (zero race exemptions!).',
          'Reasonable modification vs. accommodation: allowing a tenant’s assistance/service animal despite a "no pets" rule is a reasonable accommodation (no pet fee!), while allowing a tenant to install grab bars at tenant expense is a reasonable modification.',
          'Steering violation: an agent automatically filters out listings near a mosque or only shows homes in "family neighborhoods" without client request.',
        ],
        nonExamples: [
          'Claiming the "Mrs. Murphy" exemption protects a real estate broker who discriminates on behalf of a duplex owner (licensee involvement destroys the exemption!).',
          'Charging a disabled tenant a monthly pet deposit for a verified emotional-support or service assistance animal.',
        ],
        misconception: 'Candidates frequently list Age or Marital Status as Federal Fair Housing protected classes; Age and Marital Status belong to ECOA (lending), NOT the 7 Federal Fair Housing classes (though state/local laws may add them!).',
        dataRows: [
          ['7 Fair Housing Classes', 'Race, Color, Religion, National Origin, Sex, Disability, Familial', 'Adding Age or Marital Status (those are ECOA credit classes!)'],
          ['3 Classic Violations', 'Steering (channeling) · Blockbusting (panic) · Redlining (lending)', 'Confusing Blockbusting (agents/owners) with Redlining (lenders)'],
          ['1866 Civil Rights Act', 'Bans RACE discrimination in ALL property—ZERO exemptions', 'Applying the Mrs. Murphy exemption to race discrimination'],
        ],
        retrieval: [
          'Which federal law prohibits racial discrimination in ALL real and personal property transactions with zero exemptions?',
          'How do Steering, Blockbusting, and Redlining differ in who commits them and what conduct occurs?',
        ],
        transfer: 'Verify the 7 Fair Housing classes (no Age/Marital!), remember ZERO exemptions for race (1866 Act) or whenever a broker/discriminatory ad is involved.',
        check: {
          prompt: 'Which federal statute prohibits racial discrimination in every real estate sale or lease with ZERO exemptions, even for private owner-occupied FSBO transactions?',
          choices: [
            'Civil Rights Act of 1866',
            'Americans with Disabilities Act',
            'Equal Credit Opportunity Act only',
            'Sherman Federal Antitrust Act',
          ],
          answerIndex: 0,
          rationale: 'Upheld in Jones v. Alfred H. Mayer Co. (1968), the Civil Rights Act of 1866 bars racial discrimination in all property transactions with zero exemptions.',
        },
      },
      {
        heading: 'Environmental Hazards (1978 Lead Rule), Antitrust & Trust Account Rules',
        keyTerms: ['pre-1978 lead disclosure', 'radon and asbestos', 'Sherman Antitrust price fixing', 'commingling vs conversion', 'CERCLA Superfund'],
        content: 'Real estate licensees must safeguard consumers against environmental, antitrust, and escrow violations. Under the EPA/HUD Lead-Based Paint Disclosure Rule (target housing built BEFORE 1978), sellers/landlords MUST: (1) provide the EPA lead hazard pamphlet, (2) disclose known lead paint/records, (3) attach a signed lead warning addendum (retained 3 years), and (4) grant buyers a 10-day opportunity to conduct a lead inspection (waivable by buyer; sellers are NOT required to test or remediate!). Other hazards: Radon (odorless radioactive soil gas entering basements—mitigated by sub-slab ventilation), Asbestos (friable insulation fibers—encapsulation often safer than removal), and CERCLA / Superfund (strict, joint-and-several, retroactive liability for hazardous waste). Under the Sherman Antitrust Act, NEVER commit Price Fixing (claiming "commission is always 6%"), Market Allocation (dividing territories), Group Boycotts (refusing to show a discount broker’s listings), or Tie-in Agreements. Trust/Escrow Account Law: deposit earnest money promptly into a dedicated escrow account—NEVER Commingle (mix client funds with personal/operating funds) or Convert (spend/steal client funds)!',
        examples: [
          'Pre-1978 lead trap: a home built in 1975 requires the lead pamphlet, disclosure, and 10-day inspection opportunity—even if the seller has zero knowledge of lead paint.',
          'Sherman Antitrust violation: two competing managing brokers agree over lunch never to charge less than 6% listing commission -> felony Price Fixing!',
          'Commingling vs. Conversion: depositing buyer earnest money into the broker’s business operating checking account is Commingling; writing a rent check out of that earnest money is Conversion (theft!).',
        ],
        nonExamples: [
          'Telling a seller of a 1968 home that federal law forces the seller to pay for lead paint removal before closing.',
          'Telling a seller "all brokers in this county charge the standard 6% commission" (implies illegal price fixing!).',
        ],
        misconception: 'Examinees often mix up Commingling and Conversion; Commingling is illegally MIXING client trust funds with personal/business funds, while Conversion is illegally SPENDING/USING client trust funds.',
        dataRows: [
          ['Pre-1978 Lead Rule', 'Pamphlet + disclosure + 10-day buyer inspection (no forced abatement)', 'Forcing sellers to test or remove lead paint before closing'],
          ['Sherman Antitrust', 'NO Price Fixing, Market Allocation, Group Boycott, or Tie-ins', 'Telling clients "commission is fixed by state law at 6%"'],
          ['Trust Account Rules', 'Commingling = mixing funds · Conversion = spending/stealing funds', 'Depositing earnest money into the brokerage operating account'],
        ],
        retrieval: [
          'How many days must a seller of a pre-1978 residence give a buyer to conduct a lead-based paint inspection?',
          'What exact behavior distinguishes trust-account Commingling from Conversion?',
        ],
        transfer: 'Anchor Pre-1978 = Pamphlet + 10-day option (no forced removal); Commissions are ALWAYS negotiable; Never Mix (Commingling) or Spend (Conversion) escrow.',
        check: {
          prompt: 'Which federal environmental mandate requires giving buyers of a residence built in 1972 a 10-day opportunity to test for toxic residential coatings?',
          choices: [
            'Lead-Based Paint Disclosure',
            'CERCLA Superfund Cleanup Statute',
            'Clean Air Radon Ventilation Code',
            'Safe Drinking Water Asbestos Act',
          ],
          answerIndex: 0,
          rationale: 'Federal EPA/HUD law requires a lead hazard pamphlet, disclosure of known lead, and a 10-day buyer inspection opportunity for target housing built before 1978.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Contracts, Leases, Transfer of Title & Property Management',
    summary: 'Apply contract essentials (COLIC), contingencies and remedies, leasehold estates and lease structures, deeds and title insurance, and property management NOI/cap-rate math.',
    sections: [
      {
        heading: 'Contract Law Essentials (COLIC), Validity, Statute of Frauds & Counteroffers',
        keyTerms: ['COLIC contract elements', 'valid void voidable', 'Statute of Frauds', 'counteroffer kills offer', 'bilateral vs unilateral'],
        content: 'A legally VALID contract requires five essential elements (COLIC): Competent parties (legal age & sound mind), Offer and acceptance (mutual assent / meeting of the minds free of fraud/duress), Legal purpose, In writing (where required by Statute of Frauds—all real estate sale contracts and leases exceeding 1 year must be in writing to be ENFORCEABLE!), and Consideration (something of legal value—money, promise, or love/affection; earnest money is NOT legally required for validity!). Classify contract status cleanly: Valid (enforceable), Void (lacks essential element like illegal purpose—zero legal effect), Voidable (valid unless rescinded by injured party, e.g., minor or fraud victim), and Unenforceable (appears valid yet courts will not enforce, e.g., oral land sale violating Statute of Frauds). A Counteroffer REJECTS and KILLS the original offer and creates a brand-new offer! Distinguish Bilateral (promise for a promise, e.g., sales contract) vs. Unilateral (promise for performance, e.g., option contract or open listing).',
        examples: [
          'Counteroffer rule: Buyer offers $400,000; Seller counters $415,000; Buyer rejects -> Seller CANNOT go back and accept the original $400,000 offer because the counteroffer killed it!',
          'Void vs. Voidable: contract signed by a 16-year-old minor is VOIDABLE by the minor (not automatically void for the adult), whereas a contract to operate an illegal casino is VOID.',
          'Earnest money myth: a signed written real estate purchase contract with $0 earnest money is still VALID because mutual promises constitute consideration!',
        ],
        nonExamples: [
          'Claiming a purchase contract is void simply because the buyer put down $0 earnest money deposit.',
          'Enforcing an oral 2-year commercial warehouse lease in court despite the Statute of Frauds.',
        ],
        misconception: 'Test-takers frequently assume earnest money is legally required for a valid real estate contract; earnest money is customary proof of good faith, NOT a legal prerequisite—the buyer’s promise to pay the purchase price is valid consideration.',
        dataRows: [
          ['Valid / Void / Voidable', 'Valid = binding · Void = illegal/null · Voidable = minor/fraud opt-out', 'Calling a minor’s signed contract void instead of voidable'],
          ['Statute of Frauds', 'Land sales & leases > 1 year must be written to be enforceable', 'Saying an oral 6-month lease violates the Statute of Frauds'],
          ['Counteroffer Effect', 'Rejects and permanently terminates the original offer', 'Accepting an expired original offer after making a counteroffer'],
        ],
        retrieval: [
          'Why is a written real estate purchase contract with $0 earnest money still legally valid?',
          'What happens to the buyer’s original offer the instant a seller signs a counteroffer changing the closing date?',
        ],
        transfer: 'Verify COLIC, check Statute of Frauds (sales & >1-yr leases), remember Counteroffer = Kill Original, and Earnest Money ≠ legal requirement.',
        check: {
          prompt: 'When a seller responds to a buyer’s written purchase offer by changing the closing date and signing, what happens legally to the buyer’s original offer?',
          choices: [
            'It is terminated',
            'It stays open for seven more days',
            'It converts into an option contract',
            'It binds both parties automatically',
          ],
          answerIndex: 0,
          rationale: 'Any alteration to terms acts as a counteroffer, which legally rejects and permanently terminates the original offer while presenting a new offer to the buyer.',
        },
      },
      {
        heading: 'Purchase Contracts, Contingencies, Options, Equitable Title & Remedies',
        keyTerms: ['equitable title', 'financing contingency', 'option contract unilateral', 'liquidated damages', 'specific performance'],
        content: 'Once both buyer and seller sign a purchase contract and delivery/communication occurs, the buyer acquires EQUITABLE TITLE (right to obtain legal title at closing) while the seller retains legal title until deed delivery. Contingencies (financing, inspection, appraisal, sale-of-home) protect a party by allowing penalty-free exit if specified conditions fail in good faith. An Option Contract is a UNILATERAL contract where the optionor (seller) grants the optionee (buyer) the exclusive right to buy at a fixed price within a set period in exchange for non-refundable option consideration—binding the seller ONLY unless/until the buyer exercises! Compare Assignment (transfers rights while original party remains secondarily liable) vs. Novation (substitutes a new party/contract and RELEASES the original party!). If a party breaches: remedies include Rescission, Liquidated Damages (forfeiting agreed earnest money as full remedy), Compensatory Damages, or Specific Performance (court orders breaching party—usually a reluctant seller—to complete the exact sale because every parcel of land is unique!).',
        examples: [
          'Equitable title: after signing a binding purchase contract, the buyer holds Equitable Title and an insurable interest before closing day.',
          'Novation vs. Assignment: when a landlord approves a new tenant via NOVATION, the outgoing tenant is completely released from future lease liability.',
          'Specific performance: if a seller refuses to close after receiving a higher backup offer, the buyer may sue for Specific Performance compelling transfer of that unique parcel.',
        ],
        nonExamples: [
          'Calling an option contract a bilateral contract before the optionee exercises the purchase right.',
          'Treating "Time is of the Essence" as an optional polite reminder (missing a deadline under this clause is a material breach!).',
        ],
        misconception: 'Examinees often confuse Assignment with Novation; an Assignment transfers benefits/duties while leaving the original party on the hook if the assignee defaults, whereas Novation creates a fresh contract that RELEASES the original party.',
        dataRows: [
          ['Equitable vs Legal Title', 'Contract signed = Buyer gets Equitable Title · Deed delivered = Legal', 'Thinking the buyer owns Legal Title as soon as contract is signed'],
          ['Option Contract', 'Unilateral: binds Seller (Optionor) only; Buyer (Optionee) may walk', 'Calling an unexercised purchase option a bilateral sales contract'],
          ['Assignment vs Novation', 'Assignment = original stays liable · Novation = original RELEASED', 'Telling an assignor that assignment ends their backup liability'],
        ],
        retrieval: [
          'What form of title does a buyer hold between signing a binding purchase contract and receiving the deed at closing?',
          'Why do courts award Specific Performance in real estate breaches more readily than for ordinary consumer goods?',
        ],
        transfer: 'Anchor Contract = Equitable Title; Option = Unilateral (binds seller); Novation = New & Released; Specific Performance = Unique land.',
        check: {
          prompt: 'Which equitable court remedy compels a breaching seller to convey the exact contracted parcel because every tract of real estate is legally unique?',
          choices: [
            'Specific performance',
            'Liquidated earnest-money release',
            'Unilateral novation substitution',
            'Constructive statutory eviction',
          ],
          answerIndex: 0,
          rationale: 'Because every parcel of real estate is unique, courts may order specific performance requiring a breaching seller to complete the exact contracted transfer.',
        },
      },
      {
        heading: 'Leasehold Estates, Lease Structures (Gross/Net/Percentage) & Eviction',
        keyTerms: ['estate for years', 'periodic tenancy', 'estate at sufferance', 'triple net NNN lease', 'constructive eviction'],
        content: 'A lease grants the tenant (lessee) a non-freehold leasehold estate while the landlord (lessor) holds a reversionary interest. Memorize the four Leasehold Estates: (1) Estate for Years (DEFINITE start and end dates—whether 3 weeks or 5 years—terminates automatically with NO notice required and survives the sale of the property or death of either party!); (2) Periodic Tenancy (month-to-month or year-to-year—renews automatically until proper notice is given); (3) Estate at Will (indefinite duration terminable by either party with notice); and (4) Estate at Sufferance (holdover tenant staying past lease expiration without landlord consent). Compare commercial Lease Structures: Gross Lease (tenant pays flat rent; landlord pays taxes/insurance/maintenance), Net Lease (Single/Double/Triple Net NNN—tenant pays base rent PLUS property taxes, insurance, and maintenance), Percentage Lease (retail base rent + % of gross sales above breakpoint), and Ground Lease (long-term land-only lease). Eviction: Actual Eviction = court legal process to remove tenant; Constructive Eviction = landlord lets premises become uninhabitable (e.g., no heat/water), forcing tenant to vacate and stop paying rent.',
        examples: [
          'Estate for Years trap: a 2-month summer beach lease from June 1 to July 31 IS an Estate for Years because it has exact start and end dates!',
          'Sale-of-property rule: if a landlord sells a rented duplex mid-lease, existing valid leases SURVIVE the sale and bind the new owner!',
          'Percentage lease math: $3,000/mo base rent + 5% of monthly sales over $80,000; tenant sells $120,000 -> $3,000 + (0.05 × $40,000) = $5,000 rent.',
        ],
        nonExamples: [
          'Thinking an Estate for Years must last at least 365 days (even a 10-day definite-date lease is an Estate for Years!).',
          'Allowing a landlord to change door locks ("self-help eviction") instead of filing an unlawful detainer court action.',
        ],
        misconception: 'The classic lease exam trap is assuming an "Estate for Years" must last multiple years; ANY lease with definite beginning and ending dates (even 30 days) is an Estate for Years and ends automatically without notice.',
        dataRows: [
          ['4 Leasehold Estates', 'Years (exact dates) · Periodic (auto-renews) · Will · Sufferance (holdover)', 'Requiring a 1-year minimum length for an Estate for Years'],
          ['Gross vs NNN vs Pct', 'Gross = landlord pays OpEx · NNN = tenant pays Tax/Ins/Maint · Pct = retail', 'Claiming a Triple Net tenant pays zero property taxes'],
          ['Actual vs Constructive', 'Actual = court removes tenant · Constructive = uninhabitable forces exit', 'Thinking a tenant can claim constructive eviction while staying inside'],
        ],
        retrieval: [
          'What distinguishes an Estate at Sufferance from a Periodic Tenancy?',
          'In a retail percentage lease paying $3,000 base plus 5% of sales over $80,000, what is rent when monthly sales hit $120,000?',
        ],
        transfer: 'Anchor Estate for Years = Definite Dates (any length, no notice); NNN = Tenant pays Taxes/Insurance/Maint; Constructive Eviction = Must move out.',
        check: {
          prompt: 'Which leasehold estate describes a tenant who remains in possession after the lease expires WITHOUT the landlord’s permission?',
          choices: [
            'Estate at sufferance',
            'Estate for definite years',
            'Periodic month-to-month tenancy',
            'Express tenancy at mutual will',
          ],
          answerIndex: 0,
          rationale: 'An estate at sufferance arises when a lawful tenant holds over past lease expiration without the landlord’s consent.',
        },
      },
      {
        heading: 'Transfer of Title: Deeds, Recording, Adverse Possession & Title Insurance',
        keyTerms: ['general warranty deed', 'quitclaim deed', 'delivery and acceptance', 'constructive notice recording', 'adverse possession'],
        content: 'Voluntary alienation conveys title via a DEED signed by a competent GRANTOR (buyer/grantee does NOT need to sign!), transferring legal title ONLY upon DELIVERY AND ACCEPTANCE! Deed warranty ladder (strongest to weakest): (1) General Warranty Deed (strongest buyer protection—grantor warrants title across ALL history back to the sovereign via covenants of seisin, quiet enjoyment, against encumbrances, further assurance, and warranty forever); (2) Special Warranty Deed (grantor warrants ONLY against defects arising DURING the grantor’s own ownership period); (3) Bargain and Sale Deed (implies ownership/seisin with no express warranties); and (4) Quitclaim Deed (ZERO warranties—transfers only whatever interest, if any, the grantor holds; ideal for clearing title clouds or divorce transfers). Recording a deed in public county records is NOT required to make a deed valid between parties, yet provides CONSTRUCTIVE NOTICE to the world and establishes lien priority (Actual Notice = direct knowledge/physical inspection). Involuntary alienation includes Eminent Domain, Foreclosure, Escheat, and Adverse Possession (OCEAN: Open, Continuous, Exclusive, Adverse/Hostile, Notorious for statutory years). Title Insurance protects against past hidden title defects via a one-time premium (Owner’s policy protects buyer equity; Lender’s policy protects declining loan balance).',
        examples: [
          'Deed transfer moment: Uncle signs a warranty deed naming Niece and locks it inside his desk drawer until death -> NO title passed because Delivery & Acceptance never occurred during his lifetime!',
          'Quitclaim use case: an ex-spouse signs a Quitclaim Deed releasing any potential marital claim to clear a cloud on title.',
          'Constructive vs. Actual notice: recording a mortgage at the county recorder’s office gives CONSTRUCTIVE notice; seeing a tenant living inside the house gives ACTUAL/inquiry notice.',
        ],
        nonExamples: [
          'Requiring the Grantee (buyer) to sign a General Warranty Deed to make it legally valid.',
          'Claiming an unrecorded deed is invalid between the grantor and grantee (it is valid between them, just unprotected against subsequent bona fide purchasers!).',
        ],
        misconception: 'Examinees often think recording a deed is what legally transfers ownership; ownership passes at DELIVERY AND ACCEPTANCE—recording simply gives Constructive Notice to protect priority against third parties.',
        dataRows: [
          ['4 Deed Types', 'General Warranty (all time) · Special (own tenure) · Bargain/Sale · Quitclaim (none)', 'Assuming a Quitclaim Deed guarantees marketable clear title'],
          ['Valid Deed Delivery', 'Grantor signs; title transfers at DELIVERY & ACCEPTANCE (recording = notice)', 'Saying a deed must be signed by the buyer and recorded to pass title'],
          ['Adverse Possession', 'OCEAN: Open, Continuous, Exclusive, Adverse/Hostile, Notorious', 'Allowing a tenant with landlord permission to claim adverse possession'],
        ],
        retrieval: [
          'At what exact legal event does ownership pass from grantor to grantee under a signed deed?',
          'How does a Special Warranty Deed differ in coverage from a General Warranty Deed?',
        ],
        transfer: 'Rank deeds General > Special > Bargain & Sale > Quitclaim; Grantor signs; Delivery transfers; Recording gives Constructive Notice.',
        check: {
          prompt: 'Which deed contains ZERO warranties of title and is commonly used to release a spouse’s interest or clear a cloud on title?',
          choices: [
            'Quitclaim deed',
            'General warranty full-covenant deed',
            'Special warranty tenure-only deed',
            'Statutory trustee reconveyance deed',
          ],
          answerIndex: 0,
          rationale: 'A quitclaim deed conveys only whatever right or interest the grantor currently holds with zero warranties, making it ideal for clearing title clouds.',
        },
      },
      {
        heading: 'Property Management & Income Investment Math (PGI, EGI, NOI, Cap Rate & 1031)',
        keyTerms: ['Net Operating Income', 'IRV cap rate formula', 'Operating Expense Ratio', 'Cash-on-Cash return', '1031 tax-deferred exchange'],
        content: 'Property managers act as GENERAL AGENTS protecting the owner’s investment and maximizing Net Operating Income (NOI). Memorize the exact Commercial Income Waterfall: Potential Gross Income (PGI at 100% occupancy) - Vacancy & Collection Losses + Other Income (laundry/parking) = Effective Gross Income (EGI); then EGI - Operating Expenses (property taxes, insurance, management, utilities, repairs, reserves—NEVER mortgage debt service or income tax/depreciation!) = Net Operating Income (NOI). Plug NOI into the IRV Triangle: Value = NOI / Cap Rate (V = I / R), Cap Rate = NOI / Value (R = I / V), NOI = Value × Cap Rate (I = V × R). Remember the INVERSE rule: LOWER cap rate = HIGHER property value (and vice versa!). Key ratios: Operating Expense Ratio (OER = OpEx / EGI), Debt Service Coverage Ratio (DSCR = NOI / Annual Debt Service), and Cash-on-Cash Return = Annual Before-Tax Cash Flow (NOI - Debt Service) / Cash Invested. Tax rules: Section 121 excludes $250,000 single / $500,000 married primary-residence capital gain (lived 2 of last 5 years); Section 1031 defers gain on like-kind INVESTMENT swaps (45-day ID / 180-day close); IRS straight-line depreciation is 27.5 yrs residential / 39 yrs commercial (improvements only—never land!).',
        examples: [
          'NOI & Cap Rate math: PGI $200,000 - 5% vacancy ($10,000) + $4,000 laundry = $194,000 EGI; minus $74,000 OpEx = $120,000 NOI; at 8% cap rate -> Value = $120,000 / 0.08 = $1,500,000!',
          'Debt-service exclusion trap: NEVER subtract mortgage P&I payments when calculating NOI (mortgage debt service comes AFTER NOI to compute Before-Tax Cash Flow!).',
          '1031 Exchange deadlines: investor sells an apartment building -> must identify replacement investment property in writing within 45 days and close within 180 days (boot is taxable!).',
        ],
        nonExamples: [
          'Subtracting annual mortgage principal and interest payments as an Operating Expense when computing NOI.',
          'Using a Section 1031 tax-deferred exchange on a homeowner’s personal primary residence (investment/business property ONLY!).',
        ],
        misconception: 'The #1 income-math error is deducting mortgage payments or depreciation before NOI; NOI is strictly property-level income (EGI minus Operating Expenses) BEFORE financing debt service and owner income taxes.',
        dataRows: [
          ['Income Waterfall', 'PGI - Vacancy + Other = EGI; EGI - OpEx (NO mortgage!) = NOI', 'Subtracting mortgage debt service as an Operating Expense'],
          ['IRV Cap Rate Math', 'V = NOI / R · R = NOI / V · Lower Cap Rate = Higher Value', 'Multiplying NOI × Cap Rate instead of dividing NOI / Cap Rate'],
          ['Tax Rules (121 & 1031)', 'Sec 121: $250k/$500k home · 1031: invest 45d/180d · 27.5/39y dep', 'Applying 1031 exchange to a primary personal residence'],
        ],
        retrieval: [
          'If a commercial building produces $96,000 NOI and sells for $1,200,000, what is its capitalization rate?',
          'What are the two mandatory IRS calendar-day deadlines governing a Section 1031 like-kind exchange?',
        ],
        transfer: 'Run PGI -> EGI -> NOI (zero debt service inside OpEx!), solve IRV (V = I/R), and separate 121 (home) from 1031 (investment 45/180).',
        check: {
          prompt: 'An apartment building generates $120,000 in annual Net Operating Income (NOI) in a market demanding an 8.0% capitalization rate. What is its indicated value?',
          choices: [
            '$1,500,000',
            '$960,000 multiplying income by rate',
            '$1,200,000 using ten percent cap',
            '$1,800,000 adding annual debt service',
          ],
          answerIndex: 0,
          rationale: 'Under the IRV capitalization formula V = NOI / Cap Rate: $120,000 / 0.08 = $1,500,000 indicated market value.',
        },
      },
    ],
  },
];

function buildRealEstateDiagrams() {
  return [
    {
      id: 're-diag-01-appraisal-triad',
      title: 'Three Real Estate Appraisal Approaches & CBS/CIA Rule',
      chapterId: 're-ch-01',
      unitId: 're-d1-ownership-land-valuation',
      caption: 'Visual decision guide mapping property type to Sales Comparison (CBS/CIA), Cost Approach (Land + Repl - Dep), and Income Approach (GRM / IRV Cap Rate).',
      altText: 'Diagram showing three appraisal boxes: Sales Comparison for single-family homes adjusting comps via CBS subtract and CIA add; Cost Approach for special-use buildings summing land plus replacement minus depreciation; Income Approach for commercial properties computing Value equals NOI divided by Cap Rate.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Three Real Estate Appraisal Approaches"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="30" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Three Appraisal Approaches &amp; Valuation Formulas</text><rect x="24" y="54" width="212" height="178" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="130" y="80" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">1. Sales Comparison</text><text x="130" y="106" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Best: Homes &amp; Vacant Land</text><text x="130" y="132" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Adjust COMP Only!</text><text x="130" y="158" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CBS: Comp Better = Subtract</text><text x="130" y="180" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CIA: Comp Inferior = Add</text><text x="130" y="210" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Principle of Substitution</text><rect x="254" y="54" width="212" height="178" rx="10" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/><text x="360" y="80" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#14532d">2. Cost Approach</text><text x="360" y="106" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Best: New / Public / Churches</text><text x="360" y="132" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#15803d">Land + (Repl - Dep)</text><text x="360" y="158" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NEVER depreciate land</text><text x="360" y="180" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Physical / Func / External</text><text x="360" y="210" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">External = Always Incurable</text><rect x="484" y="54" width="212" height="178" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="590" y="80" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">3. Income Approach</text><text x="590" y="106" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Best: Rentals &amp; Commercial</text><text x="590" y="132" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#a16207">Value = NOI / Cap Rate</text><text x="590" y="158" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1-4 Units: GRM x Mo. Rent</text><text x="590" y="180" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Lower Cap Rate = Higher Val</text><text x="590" y="210" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Exclude Debt Service in NOI</text></svg>',
    },
    {
      id: 're-diag-02-trid-closing-math',
      title: 'TRID 3-Day Windows, LTV Base & Seller Net / Proration Flow',
      chapterId: 're-ch-02',
      unitId: 're-d2-financing-lending-math',
      caption: 'Timeline and calculation reference for TRID Loan Estimate (3 business days), Closing Disclosure (3 business days pre-close), LTV lower-of-two rule, Seller Net, and Arrears vs. Prepaid prorations.',
      altText: 'Diagram showing TRID 3-day Loan Estimate and Closing Disclosure checkpoints alongside core closing formulas: LTV on lower of price or appraisal, Discount Points equals 1% of loan, Seller Net Price equals Net plus Costs divided by 1 minus Commission Rate, and Arrears Debit Seller Credit Buyer.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="TRID Timeline and Real Estate Closing Math"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">TRID Timelines &amp; Real Estate Financing / Settlement Math</text><rect x="24" y="46" width="672" height="62" rx="8" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="135" y="72" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#312e81">Loan Application</text><text x="135" y="92" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">6 TRID Items Received</text><text x="360" y="72" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#4338ca">Loan Estimate (LE)</text><text x="360" y="92" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">&lt;= 3 Business Days Post-App</text><text x="585" y="72" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#312e81">Closing Disclosure (CD)</text><text x="585" y="92" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">&gt;= 3 Business Days Pre-Close</text><rect x="24" y="124" width="326" height="114" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">LTV, Points &amp; Amortization</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">LTV Base = LOWER(Price, Appraisal)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1 Discount Point = 1% of LOAN Amount</text><text x="187" y="216" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Mo. Int = (Current Bal x Rate) / 12</text><rect x="370" y="124" width="326" height="114" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Seller Net &amp; Prorations</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Price = (Net + Costs) / (1 - Comm%)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Arrears Tax: Debit Seller / Credit Buyer</text><text x="533" y="216" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Prepaid Tax: Credit Seller / Debit Buyer</text></svg>',
    },
    {
      id: 're-diag-03-agency-fair-housing',
      title: 'Agency Fiduciary Matrix (OLD CAR) & Federal Fair Housing Map',
      chapterId: 're-ch-03',
      unitId: 're-d3-agency-fair-housing-ethics',
      caption: 'Side-by-side matrix separating Client fiduciary duties (OLD CAR) from Customer honesty/latent-defect duties alongside the 7 Federal Fair Housing classes and 1866 zero-exemption rule.',
      altText: 'Diagram pairing Client OLD CAR duties (Obedience, Loyalty, Disclosure, Confidentiality, Accounting, Reasonable Care) and Customer duties (Honesty, Fairness, Latent Defects) with the 7 Federal Fair Housing classes (Race, Color, Religion, National Origin, Sex, Disability, Familial Status) plus Civil Rights Act of 1866 zero exemptions for race.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Agency OLD CAR and Fair Housing Matrix"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Agency Duties (OLD CAR) &amp; Federal Fair Housing Protections</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Client vs. Customer Duties</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">CLIENT: OLD CAR</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Obedience (lawful) · Loyalty · Disclosure</text><text x="187" y="144" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Confidentiality (survives!) · Accounting · Care</text><text x="187" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">CUSTOMER (3rd Party)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Honesty · Fairness · Material/Latent Defects</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Dual Agency requires WRITTEN consent of both</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#b91c1c" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7f1d1d">Federal Fair Housing &amp; 1866 Act</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">7 Protected Classes (1968/1974/1988)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Race · Color · Religion · National Origin</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sex · Disability · Familial Status (&lt;18)</text><text x="533" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#7f1d1d">Civil Rights Act of 1866</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ZERO Exemptions for Race Discrimination</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Banned: Steering · Blockbusting · Redlining</text></svg>',
    },
    {
      id: 're-diag-04-deeds-noi-waterfall',
      title: 'Deed Warranty Ladder & Commercial NOI Income Waterfall',
      chapterId: 're-ch-04',
      unitId: 're-d4-contracts-title-mgmt',
      caption: 'Visual comparison ranking the four primary deeds by warranty strength alongside the PGI-to-EGI-to-NOI-to-Value commercial income waterfall.',
      altText: 'Diagram showing Deed Warranty Ladder from General Warranty (strongest, all history) down through Special Warranty (grantor tenure), Bargain and Sale, to Quitclaim (zero warranties), alongside the Income Waterfall: PGI minus Vacancy plus Other equals EGI, minus Operating Expenses (no debt service) equals NOI, divided by Cap Rate equals Value.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Deed Warranty Ladder and NOI Waterfall"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Deed Warranty Ladder &amp; Commercial NOI Waterfall</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Deed Protection (High to Low)</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">1. General Warranty (All History)</text><text x="187" y="130" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2. Special Warranty (Grantor Tenure Only)</text><text x="187" y="158" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3. Bargain &amp; Sale (Implies Ownership)</text><text x="187" y="186" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">4. Quitclaim (Zero Warranties / Clouds)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Transfers at Delivery &amp; Acceptance; Record = Notice</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Commercial Income Waterfall</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PGI (100% Occupancy Rent)</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">- Vacancy/Loss + Other Income = EGI</text><text x="533" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">- Operating Expenses (NO Mortgage!)</text><text x="533" y="176" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#047857">= Net Operating Income (NOI)</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#064e3b">Value = NOI / Cap Rate</text><text x="533" y="224" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Cash Flow = NOI - Debt Service</text></svg>',
    },
  ];
}

module.exports = { REAL_ESTATE_CHAPTER_SPECS, buildRealEstateDiagrams };
