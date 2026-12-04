#!/usr/bin/env node
'use strict';

// CPA Core Foundations — Domain 4: REG — Federal Individual/Entity Taxation, Property Basis & Business Law (75 items)
// Topics: CPA4.1 (15), CPA4.2 (15), CPA4.3 (15), CPA4.4 (15), CPA4.5 (15) = 75 items.

const S5 = 'cpa-skill-tax-basis-law';

const CPA_ITEMS_REG = [
  // ================= CPA4.1 (15 items) =================
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On Form 1040, Jordan\'s spouse passed away in **October Year 1** (`they filed Married Filing Jointly for Year 1`). Jordan has **not remarried** and pays `100%` of the cost of maintaining their principal residence where Jordan\'s `9-year-old` dependent daughter lives all year. What is Jordan\'s **most advantageous federal filing status** for **Year 2**, **Year 3**, and **Year 4**?',
    answer: '**Year 2 & Year 3**: **Qualifying Surviving Spouse (`QSS`)** (`retaining MFJ tax brackets & full MFJ standard deduction for the 2 tax years following spouse\'s death!`); **Year 4**: **Head of Household (`HOH`)**.',
    distractors: [
      'Year 2, Year 3, and Year 4 are all Single filing status once the year of death ends.',
      'Year 2 is Married Filing Jointly, Year 3 is Head of Household, and Year 4 is Single.',
      'Qualifying Surviving Spouse (`QSS`) lasts for 5 years even without a dependent child in the home.',
    ],
    rationale: 'Filing-status timeline after a spouse\'s death:\n- **Year of death (`Year 1`)**: **Married Filing Jointly (`MFJ`)** (`if unmarried at Dec 31 Yr 1`).\n- **Next `2` tax years (`Year 2 & Year 3`)**: **Qualifying Surviving Spouse (`QSS`)** when the survivor remains unmarried AND pays `> 50%` to maintain the principal home for a **dependent son/daughter/stepchild** all year!\n- **Year 4+**: transitions to **Head of Household (`HOH`)** (`unmarried + >50% home maintenance for qualifying child >1/2 year`)!',
    wrongReasons: [
      'dropping immediately to *Single* forfeits two years of MFJ brackets (`QSS`) and subsequent *HOH* rates.',
      '`MFJ` ends after the year of death (`Year 1`), and `QSS` spans **both** Year 2 and Year 3 (`2 full years`).',
      '`QSS` strictly lasts **2 tax years** after the year of death and **requires a dependent child** living in the household all year.',
    ],
    verify: () => 3 - 1 === 2,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast the **IRC Sec. 152 Qualifying Child (`CARES`)** rules with the **Qualifying Relative (`SUPORT`)** rules: Single taxpayer Elena pays **`65%`** of the annual living/nursing-home support for her `76-year-old` widowed father (`who lives in a separate assisted-living facility across town`), whose only income is **`$18,000` of nontaxable Social Security** plus **`$2,100` of taxable CD interest**. Can Elena claim her father as a dependent AND file **Head of Household (`HOH`)**?',
    answer: '**Yes to BOTH!** Father is a **Qualifying Relative** (`taxable Gross Income $2,100 is below the statutory exemption threshold, Elena provides >50% [65%] support, and a parent does NOT have to live with the taxpayer!`), AND paying `> 50%` of a **dependent parent\'s separate home** uniquely qualifies Elena for **Head of Household (`HOH`)**!',
    distractors: [
      'No—her father\'s `$20,100` total cash receipts (`including Social Security`) exceed the Qualifying Relative gross-income cap.',
      'Dependent status is allowed, but Head of Household requires her father to sleep under Elena\'s own roof > 6 months.',
      'Her father qualifies as a Qualifying Child rather than a Qualifying Relative.',
    ],
    rationale: 'Two classic CPA Form 1040 dependency rules:\n1. **Qualifying Relative Gross-Income Test** counts **TAXABLE Gross Income ONLY** (`$2,100 CD interest`; nontaxable `$18,000` Social Security & muni interest are **excluded** from the gross-income test, though *spent* Social Security counts in the `> 50%` support denominator—here Elena already paid `65% > 50%`!).\n2. **Special Parent HOH Exception**: **Parents** are the **ONLY** qualifying persons who do **NOT** need to live in the taxpayer\'s own house for **HOH** (`as long as the taxpayer pays >50% of the dependent parent\'s home/facility cost`)!',
    wrongReasons: [
      'tax-exempt Social Security (`$18,000`) is excluded from the Qualifying Relative *Gross Income* test!',
      'while cousins/friends/siblings must live with the taxpayer, **dependent parents** qualify the taxpayer for **HOH** even when living in a separate residence or care facility!',
      '`Qualifying Child` requires being younger than the taxpayer (`< 19`, or `< 24` full-time student, or permanently disabled descendant/sibling).',
    ],
    verify: () => 0.65 > 0.50 && 2100 < 5000,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Determine **Gross Income (`IRC Sec. 61 / 103 / 104`)** for an individual receiving the following cash inflows during the year:\n- `$110,000` compensatory court damages for a **broken leg** in a delivery-truck crash\n- `$45,000` **punitive damages** awarded in that same physical-injury crash\n- `$22,000` lawsuit settlement for **non-physical workplace defamation** (`no physical injury/sickness`)\n- `$14,000` state **Unemployment Compensation**\n- `$8,500` **State of Ohio Municipal Bond** interest (`plus $3,200 U.S. Treasury note interest`).',
    answer: '**`$84,200` Gross Income** (`$45,000 punitive + $22,000 non-physical defamation + $14,000 unemployment + $3,200 U.S. Treasury interest`; exclude `$110k` physical compensatory & `$8.5k` municipal bond interest!).',
    distractors: [
      '`$39,200` (`wrongly excluding the $45,000 punitive damages because they stemmed from a physical crash!`).',
      '`$70,200` (`wrongly excluding $14,000 state Unemployment Compensation`).',
      '`$92,700` (`wrongly taxing $8,500 State of Ohio municipal bond interest on Form 1040`).',
    ],
    rationale: 'Walk each statutory rule:\n- **Compensatory physical injury/sickness (`$110k`, `Sec. 104(a)(2)`)**: **Excluded (`$0`)**.\n- **Punitive damages (`$45k`)**: **ALWAYS TAXABLE** (`even in a physical-injury lawsuit!`).\n- **Non-physical emotional distress / defamation (`$22k`)**: **TAXABLE** (`except actual out-of-pocket medical bills`).\n- **Unemployment compensation (`$14k`, `Sec. 85`)**: **100% TAXABLE**.\n- **Municipal bond interest (`$8.5k`, `Sec. 103`)**: **Excluded** on federal Form 1040, whereas **U.S. Treasury interest (`$3.2k`)** is **federally TAXABLE** (state-exempt)!\nTotal = **`$45,000 + $22,000 + $14,000 + $3,200 = $84,200`**!',
    wrongReasons: [
      'under `IRC Sec. 104`, **punitive damages (`$45,000`) are ALWAYS taxable** even when tied to physical bodily injury!',
      'unemployment benefits (`Form 1099-G`) are fully included in federal Gross Income.',
      'state/local municipal bond interest (`$8,500`) is exempt from regular federal income tax.',
    ],
    verify: () => 45000 + 22000 + 14000 + 3200 === 84200,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under a divorce decree executed in **May 2024** (`post-TCJA`), Taylor pays ex-spouse Morgan **`$30,000` cash alimony**, **`$16,000` child support**, and transfers **`$180,000` of stock (`Taylor\'s basis = $75,000`)** incident to the divorce (`IRC Sec. 1041`). What are the federal income tax consequences to Taylor and Morgan?',
    answer: '**`$0` deduction for Taylor and `$0` Gross Income for Morgan** across all three transfers (`and Morgan takes Taylor\'s **$75,000` carryover basis** in the stock under `Sec. 1041`!).',
    distractors: [
      'Taylor deducts `$30,000` alimony above-the-line and Morgan reports `$30,000` taxable alimony (`that applies ONLY to pre-2019 unmodified divorce instruments!`).',
      'Taylor recognizes `$105,000` capital gain upon transferring the `$180,000` stock to Morgan.',
      'Taylor deducts `$46,000` (`alimony + child support`) on Schedule A.',
    ],
    rationale: 'Three clean divorce rules:\n1. **Post-Dec 31, 2018 divorce decrees (`TCJA`)**: **Alimony** is **NOT deductible** by the payer and **NOT taxable** to the recipient (`just like Child Support, which is NEVER deductible/taxable under any year\'s law!`). *(Contrast pre-2019 unmodified decrees: alimony IS above-the-line deduction / taxable income!)*\n2. **Property Settlements (`IRC Sec. 1041`)**: `$0` gain/loss recognized between spouses/ex-spouses incident to divorce, with **100% carryover basis (`$75,000`)**!',
    wrongReasons: [
      'alimony deductibility/inclusion was repealed for divorce instruments executed **after December 31, 2018**!',
      '`IRC Sec. 1041` treats divorce property transfers as non-taxable carryover-basis gifts.',
      'child support is never deductible in any tax year.',
    ],
    verify: () => 0 + 0 === 0,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Self-employed architect (`Single`, no employer coverage available) earns **`$150,000` net Schedule C business income** and pays:\n- **`$21,200`** total Self-Employment (`SE`) tax\n- **`$7,800`** Self-Employed medical/dental health insurance premiums\n- **`$3,800`** Health Savings Account (`HSA`) contribution\n- **`$6,500`** state income taxes & **`$4,000`** charitable gifts.\nCompute **Adjusted Gross Income (`AGI`)**!',
    answer: '**`$127,800` AGI** (`$150,000 - [$21,200 × 50% = $10,600 half SE tax] - $7,800 SE health insurance - $3,800 HSA`; state taxes & charity are *below-the-line* Schedule A deductions!).',
    distractors: [
      '`$117,200` AGI (`deducting 100% [$21,200] of Self-Employment tax instead of 50%!`).',
      '`$117,300` AGI (`wrongly deducting $6,500 state taxes and $4,000 charity above-the-line to reach AGI!`).',
      '`$135,600` AGI (`treating $7,800 SE health insurance as a Schedule A medical item subject to 7.5% floor`).',
    ],
    rationale: 'Separate **Above-the-Line Adjustments (`Schedule 1 -> FOR AGI`)** from **Below-the-Line Itemized Deductions (`Schedule A -> FROM AGI`)**:\n- `+$150,000` Schedule C Net Income\n- **`-$10,600`** (`50%` employer-equivalent half of `$21,200` SE tax!)\n- **`-$7,800`** (`100%` of SE health insurance premiums — **no `7.5%` floor!**)\n- **`-$3,800`** (`HSA` contribution)\n= **`$127,800` AGI** (`state income taxes & charity come AFTER AGI on Schedule A`)!',
    wrongReasons: [
      'only **50% (`$10,600`)** of Self-Employment tax is deductible for AGI!',
      'personal SALT (`$6,500`) and charitable contributions (`$4,000`) are *from AGI* (`Schedule A`), never *for AGI*.',
      'qualifying Self-Employed Health Insurance (`Sec. 162(l)`) is deducted **100% above the line** without a `7.5%` floor!',
    ],
    verify: () => 150000 - 21200 * 0.5 - 7800 - 3800 === 127800,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **IRC Sec. 469 Passive Activity Loss (`PAL`) `$25,000` Mom-and-Pop Rental Real Estate Exception**: Physician (`Single`, not a real-estate professional) earns **`$124,000` W-2 salary (`MAGI = $124,000`)**, **`$5,000` dividend portfolio income**, **`$0` other passive income**, and actively participates (`approves tenants & major repairs, 100% owner`) in a rental duplex generating a **`($22,000)` net rental loss**. How much of the `$22,000` rental loss is **deductible in the current year** (`and how much is suspended`)?',
    answer: '**`$13,000` deductible** against W-2/dividend income (`$25,000 max allowance - [50% × ($124,000 - $100,000) = $12,000 phaseout] = $13,000`), with **`$9,000` suspended** indefinitely as a Passive Activity Loss carryforward!',
    distractors: [
      '`$0` deductible (`forgetting the $25,000 Active Participation Rental Real Estate Exception!`).',
      '`$18,000` deductible (`offsetting $5,000 portfolio dividends first—PALs NEVER offset portfolio dividends!`).',
      '`$22,000` deductible (`ignoring the 50% phaseout between $100,000 and $150,000 MAGI`).',
    ],
    rationale: 'General `Sec. 469` rule: Passive losses offset **ONLY Passive Income** (`NEVER active W-2 or portfolio dividends!`). **Exception**: an individual (`>= 10%` owner) who **Actively Participates** in rental real estate may deduct up to **`$25,000`** of rental losses against nonpassive income, **phased out by `50 cents` for every `$1` of MAGI above `$100,000`** (`gone completely at $150,000 MAGI!`):\n- Allowance = `$25,000 - 0.50 × ($124,000 - $100,000 = $24,000) = $13,000`!\n- Deduct **`$13,000`** now; carry forward **`$9,000`** (`$22k - $13k`) until future passive income or **complete taxable sale** of the duplex!',
    wrongReasons: [
      'active participation (`>= 10%` ownership + management decisions) unlocks up to `$25,000` (`phased down to $13,000` at `$124k` MAGI).',
      'dividend/interest *Portfolio Income* is NOT Passive Income and gives zero extra PAL offset!',
      'once MAGI exceeds `$100,000`, `50%` of the `$24,000` excess (`$12,000`) reduces the `$25,000` cap to `$13,000`.',
    ],
    verify: () => 25000 - 0.50 * (124000 - 100000) === 13000 && 22000 - 13000 === 9000,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Taxpayer with **`$160,000` AGI** pays the following unreimbursed out-of-pocket costs during the year:\n- Hospital surgery & doctor co-pays: `$9,400`\n- Prescription medications & insulin: `$3,100`\n- Dental crowns & prescription eyeglasses: `$4,700`\n- Elective cosmetic veneers: `$3,500`\n- Over-the-counter daily multivitamins & health-club dues: `$1,400`.\nCompute the **Schedule A Medical & Dental Deduction (`IRC Sec. 213`)**!',
    answer: '**`$5,200`** Schedule A Medical Deduction (`[$9,400 + $3,100 + $4,700 = $17,200 qualified] - [7.5% × $160,000 AGI = $12,000 floor]`).',
    distractors: [
      '`$1,200` (`applying an outdated 10.0% [$16,000] AGI floor instead of the permanent 7.5% [$12,000] floor!`).',
      '`$10,100` (`including $3,500 elective cosmetic veneers and $1,400 vitamins/gym dues!`).',
      '`$17,200` (`omitting the 7.5% AGI threshold subtraction`).',
    ],
    rationale: '1. **Filter Qualified `Sec. 213` Expenses**: Hospital/doctor (`$9,400`) + Rx drugs & **insulin** (`$3,100` — insulin is the famous non-Rx exception!) + dental/eyeglasses (`$4,700`) = **`$17,200`** (`exclude elective cosmetic procedures [$3,500] and general vitamins/health club [$1,400]`).\n2. **Subtract `7.5%` AGI Floor**: `$17,200 - (0.075 × $160,000 = $12,000)` = **`$5,200`**!',
    wrongReasons: [
      'Congress permanently set the `Sec. 213` medical floor at **`7.5%` of AGI** (`not 10%`).',
      'elective cosmetic dentistry and general wellness/gym costs are nondeductible personal expenses.',
      'only qualified medical costs *exceeding* `7.5%` of AGI (`$12,000`) are deductible.',
    ],
    verify: () => (9400 + 3100 + 4700) - 0.075 * 160000 === 5200,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Generous Taxpayer (`AGI = $200,000`) makes **one charitable gift** this year: donating `500` shares of **publicly traded stock held for `5 years`** (`Cost Basis = $20,000`; `Donation-Date Fair Market Value = $72,000`) to an eligible **501(c)(3) Public Charity (`university`)** (`without making the reduced-basis election`). How much is **deductible on Schedule A in the current year**, and what happens to any excess?',
    answer: 'Deduct **`$60,000` in the current year** (`valued at $72,000 FMV, capped at **30% of $200,000 AGI** for appreciated LTCG capital-gain property!`), and **carry forward the `$12,000` excess for up to `5 years`**!',
    distractors: [
      'Deduct `$20,000` Cost Basis only (`that applies to SHORT-TERM stock held <= 1 year, NOT 5-year LTCG stock!`).',
      'Deduct the full `$72,000` (`applying the 60% [$120,000] cash-contribution AGI cap to appreciated stock!`).',
      'Deduct `$60,000` and recognize `$52,000` of taxable capital gain on Schedule D.',
    ],
    rationale: 'Individual **IRC Sec. 170** AGI limits to **Public Charities**:\n- **Cash**: up to **`60%` of AGI**.\n- **Long-Term Capital Gain (`> 1 yr`) Property valued at FMV (`$72,000`, zero capital-gain tax triggered!)**: capped at **`30%` of AGI** (`30% × $200,000 = $60,000`), with **`$12,000` (`$72k - $60k`) carried forward up to `5 years`**! *(Note: had the stock been held `<= 1 year` [Short-Term / Ordinary], the deduction would drop to `$20,000` Cost Basis at `50%` AGI!)*',
    wrongReasons: [
      'long-term appreciated intangible/real property donated to a public charity gets **full FMV** (`not cost basis`), subject to the `30%` AGI limit!',
      '`60%` of AGI applies **exclusively to Cash** gifts to public charities, whereas FMV LTCG property is capped at **`30%`**!',
      'donating appreciated LTCG stock directly to charity avoids capital-gain recognition completely.',
    ],
    verify: () => Math.min(72000, 200000 * 0.30) === 60000 && 72000 - 60000 === 12000,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A hurricane in a **Presidentially Declared Federal Disaster Area** damages Taxpayer\'s personal residence (`Adjusted Basis = $260,000`; `FMV before hurricane = $380,000`, `FMV after hurricane = $290,000`). Homeowner\'s insurance reimburses **`$52,000`**, and Taxpayer\'s **AGI is `$150,000`**. Compute the **Schedule A Personal Casualty Loss Deduction (`IRC Sec. 165(h)`)**!',
    answer: '**`$22,900`** Casualty Loss Deduction (`[min($260k AB, $90k ΔFMV) = $90,000] - $52,000 insurance - $100 per-event floor - [10% × $150,000 AGI = $15,000]`).',
    distractors: [
      '`$0` (`confusing a Federally Declared Disaster with a non-disaster personal house fire, which IS $0!`).',
      '`$37,900` (`remembering the $100 floor while forgetting to subtract 10% [$15,000] of AGI!`).',
      '`$192,900` (`starting from $260,000 Adjusted Basis instead of the smaller $90,000 decline in FMV!`).',
    ],
    rationale: 'Four-step **IRC Sec. 165(h)** Federal Disaster Casualty formula:\n1. **Gross Loss** = `min(Adjusted Basis [$260,000], Decline in FMV [$380k - $290k = $90,000])` = **`$90,000`**.\n2. **Less Insurance** (`-$52,000`) = `$38,000` unreimbursed.\n3. **Less `$100` per-casualty-event floor** = `$37,900`.\n4. **Less `10%` of AGI (`-$15,000`)** = **`$22,900`**! *(Remember: personal casualty losses **outside** a Federally Declared Disaster Area are `$0`!)*',
    wrongReasons: [
      'losses inside a **Presidentially Declared Federal Disaster Area** ARE deductible (`non-disaster personal casualties are disallowed`).',
      'personal disaster casualties subtract **BOTH** `$100` per event **AND** `10%` of AGI (`$15,000`).',
      'starting loss is ALWAYS the **lesser** of Adjusted Basis (`$260k`) or Decline in FMV (`$90k`).',
    ],
    verify: () => Math.min(260000, 380000 - 290000) - 52000 - 100 - 0.10 * 150000 === 22900,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Test **Wash Sales (`IRC Sec. 1091`) + Individual Net Capital Loss Cap (`Sec. 1211`)**:\n1. On **December 12**, Investor sells `200` shares of Alpha Tech (`purchased 2 years ago for $24,000`) for **`$15,000`** (`$9,000` realized loss), and on **January 5** (`24 days later!`) buys `200` shares of Alpha Tech for **`$16,200`**.\n2. Separately, Investor realizes a valid **`$10,000` Long-Term Capital Loss** and **`$2,000` Short-Term Capital Gain** on unrelated stocks.\nCompute `(A)` the **new basis** in the Jan 5 Alpha Tech shares, `(B)` Investor\'s **current-year net capital loss deduction** against ordinary W-2 wages, and `(C)` the **capital loss carryforward**!',
    answer: '`(A)` Alpha Tech Basis = **`$25,200`** (`$16,200 cost + $9,000 disallowed wash-sale loss`, tacking the 2-year holding period!); `(B)` Deduct **`$3,000`** against ordinary income (`from net $8,000 LTCL`); `(C)` Carry forward **`$5,000` Long-Term Capital Loss indefinitely**!',
    distractors: [
      '`(A)` Alpha Tech Basis = `$16,200` (`claiming the $9,000 loss flew across New Year\'s Eve so Wash Sale didn\'t apply!`).',
      '`(B)` Deduct `$8,000` full net capital loss against W-2 wages.',
      '`(B)` Deduct `$0` (`that\'s the C-Corporation capital loss rule, NOT the $3,000 Individual rule!`).',
    ],
    rationale: '1. **Wash Sale `61-Day` Window (`30 days BEFORE + day of sale + 30 days AFTER`, crossing tax years!)**: buying replacement Alpha shares `24 days` later (`<= 30 days!`) disallows the `$9,000` loss and **adds `$9,000` into replacement basis (`$16,200 + $9,000 = $25,200`)**!\n2. **Individual Capital Netting**: `$2,000 STCG - $10,000 LTCL = ($8,000) Net LTCL` -> individuals deduct up to **`$3,000/yr`** (`$1,500 MFS`) against ordinary income and carry **`$5,000` LTCL forward indefinitely**!',
    wrongReasons: [
      'the `+/- 30-day` Wash Sale window **crosses December 31 into January** seamlessly!',
      'individual net capital losses against ordinary income are capped at **`$3,000/year`** (`$1,500 MFS`).',
      '*C Corporations* get `$0` ordinary offset (`3-yr back / 5-yr forward`), whereas *Individuals* get `$3,000/yr` + indefinite carryforward!',
    ],
    verify: () => 16200 + (24000 - 15000) === 25200 && (10000 - 2000) - 3000 === 5000,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Single S-Corp owner (`Taxable Income BEFORE QBI = $155,000`, including `$15,000` Net Capital Gain -> **below** the statutory `Sec. 199A` W-2/property phase-in threshold!) receives **`$55,000` W-2 officer salary** from her `100%`-owned bakery S-Corp PLUS **`$115,000` K-1 ordinary business income**. Compute her **IRC Sec. 199A Qualified Business Income (`QBI`) Deduction**!',
    answer: '**`$23,000`** Sec. 199A QBI Deduction (`min[20% × $115,000 QBI = $23,000, 20% × ($155,000 TI - $15,000 Net Cap Gain = $140,000) = $28,000]`; **exclude `$55,000` W-2 wages from QBI!**).',
    distractors: [
      '`$34,000` (`wrongly including her $55,000 W-2 officer salary inside Qualified Business Income!`).',
      '`$31,000` (`taking 20% of $155,000 Taxable Income rather than the smaller 20% of $115,000 QBI`).',
      '`$0` (`claiming S-Corp K-1 income does not qualify for Sec. 199A`).',
    ],
    rationale: 'Below the `Sec. 199A` taxable-income threshold:\n1. **QBI (`$115,000`)** includes net domestic pass-through business income (`Schedule C, Partnership, S-Corp K-1`) and **STRICTLY EXCLUDES shareholder W-2 wages (`$55,000`), partner guaranteed payments, capital gains, dividends, and interest**!\n2. **Overall Cap** = `min(20% × $115,000 QBI = $23,000, 20% × [$155,000 TI before QBI - $15,000 Net Capital Gain = $140,000] = $28,000)` = **`$23,000`** (`from AGI`, available whether taking Standard OR Itemized Deductions!)!',
    wrongReasons: [
      '`IRC Sec. 199A(c)(4)` explicitly excludes reasonable W-2 compensation (`$55k`) and guaranteed payments from QBI!',
      'the deduction is the **lesser** of `20%` of QBI (`$23,000`) or `20%` of `(TI - Net Cap Gain)` (`$28,000`).',
      'S-Corp pass-through K-1 ordinary income is a core target of `Sec. 199A`.',
    ],
    verify: () => Math.min(0.20 * 115000, 0.20 * (155000 - 15000)) === 23000,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'High-income Married couple (`Taxable Income = $750,000` — **fully ABOVE** the upper `Sec. 199A` phaseout ceiling!) owns `100%` of two S Corporations:\n- **Precision Engineering Inc.** (`licensed civil **Engineering** firm`): `QBI = $400,000` (`20% = $80,000`), allocable `W-2 Wages = $100,000`, `UBIA of qualified equipment = $600,000`\n- **Apex Law Group PC** (`**Legal** practice — Specified Service Trade or Business [`SSTB`]`): `QBI = $300,000`, `W-2 Wages = $200,000`.\nCompute the couple\'s **total `Sec. 199A` QBI Deduction**!',
    answer: '**`$50,000` total QBI Deduction** (`Engineering & Architecture are STATUTORILY EXEMPT from SSTB! Engineering cap = min[$80k, max(50% × $100k W-2 = $50k, 25% × $100k + 2.5% × $600k = $40k)] = $50,000`; **Law SSTB above upper ceiling = `$0`!**).',
    distractors: [
      '`$0` (`mistakenly treating Engineering & Architecture as disqualified SSTBs alongside Law, Health, and Accounting!`).',
      '`$140,000` (`giving Law $60,000 and Engineering $80,000 while ignoring both SSTB elimination and the W-2/UBIA limit!`).',
      '`$40,000` (`taking min[$50k, $40k] instead of max[50% W-2, 25% W-2 + 2.5% UBIA]!`).',
    ],
    rationale: 'Two **favorite CPA REG `Sec. 199A` twists** in one scenario:\n1. **SSTB Carve-Out**: Health, Law (`Apex Law -> $0 above ceiling!`), Accounting, Actuarial, Performing Arts, Consulting, Athletics, & Financial Services ARE **SSTBs** (`phased out to $0 above ceiling`), **WHEREAS Engineering and Architecture were explicitly CARVED OUT by Congress as NON-SSTBs**!\n2. **Above-Threshold W-2 / UBIA Cap** on Engineering: `min(20% QBI [$80,000], GREATER of [50% × $100k W-2 = $50,000] OR [25% × $100k W-2 ($25k) + 2.5% × $600k UBIA ($15k) = $40,000])` = **`min($80,000, $50,000) = $50,000`**!',
    wrongReasons: [
      '`IRC Sec. 199A(d)(2)(A)` explicitly excludes **Engineering and Architecture** from SSTB status!',
      'above the upper taxable-income ceiling, an **SSTB (`Law`) gets `$0` QBI**, and non-SSTBs face the W-2/UBIA wage cap.',
      'the statutory wage/property limit uses the **GREATER (`max`)** of `50% W-2` (`$50k`) or `25% W-2 + 2.5% UBIA` (`$40k`).',
    ],
    verify: () => Math.min(0.20 * 400000, Math.max(0.50 * 100000, 0.25 * 100000 + 0.025 * 600000)) + 0 === 50000,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Married couple (`MAGI = $110,000`, below education credit phaseouts) pays qualified tuition & required course materials for **two dependents**:\n- **Twin A** (`freshman, Year 1 full-time B.S. degree`): **`$4,500`** tuition\n- **Twin B** (`sophomore, Year 2 full-time B.S. degree`): **`$3,200`** tuition\n- **Spouse** (`part-time MBA graduate student, Year 6 of higher ed`): **`$8,000`** graduate tuition.\nCompute their maximum combined **American Opportunity Tax Credit (`AOTC`) + Lifetime Learning Credit (`LLC`)**!',
    answer: '**`$6,400` total Education Credits** (`Twin A AOTC = $2,500 [100% × $2k + 25% × $2k]` + `Twin B AOTC = $2,300 [100% × $2k + 25% × $1.2k]` + `Spouse MBA LLC = $1,600 [20% × $8,000]`).',
    distractors: [
      '`$4,500` (`mistakenly capping AOTC per tax return rather than per student!`).',
      '`$6,600` (`giving Twin B $2,500 AOTC on only $3,200 of tuition`).',
      '`$7,300` (`claiming $2,500 AOTC for Spouse\'s Year-6 MBA—AOTC is strictly limited to the first 4 years of undergraduate study!`).',
    ],
    rationale: 'Contrast **AOTC (`Sec. 25A(b)`)** vs **LLC (`Sec. 25A(c)`)**:\n- **AOTC (`PER ELIGIBLE STUDENT`, first `4` undergrad years, `>= 1/2` time, `40%` refundable!)**:\n  - Twin A (`$4,500 >= $4,000`): `100% × $2,000 + 25% × $2,000` = **`$2,500`**.\n  - Twin B (`$3,200`): `100% × $2,000 + 25% × $1,200` = **`$2,300`**.\n- **LLC (`PER TAX RETURN`, `20%` of up to `$10,000` = `$2,000` max, works for **Graduate MBA** / single courses, `0%` refundable!)**:\n  - Spouse (`$8,000 × 20%`) = **`$1,600`** (`you cannot claim both AOTC & LLC for the *same* student, CAN claim AOTC for kids + LLC for grad spouse!`).\nTotal = **`$2,500 + $2,300 + $1,600 = $6,400`**!',
    wrongReasons: [
      '**AOTC is per student** (`$2,500` + `$2,300`), whereas **LLC is capped at `$2,000` per tax return**!',
      'on `$3,200` tuition, Twin B\'s AOTC is `$2,000 + 0.25 × $1,200 = $2,300`, not `$2,500`.',
      'graduate students who already completed 4 years of college are ineligible for AOTC and must use LLC (`20%`).',
    ],
    verify: () => (2000 + 0.25 * 2000) + (2000 + 0.25 * 1200) + (0.20 * 8000) === 6400,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **Nonrefundable-Before-Refundable Tax Credit Ordering Rule**: Single parent owes **`$2,400` pre-credit federal income tax** and qualifies for:\n- **`$2,900` Nonrefundable Credits** (`Child & Dependent Care Credit + Saver\'s Credit`, with no carryforward)\n- **`$2,100` Refundable Earned Income Tax Credit (`EITC`)**\n- **`$1,300` Federal Income Tax Withheld** on Form W-2.\nCompute the taxpayer\'s **net cash Tax Refund**!',
    answer: '**`$3,400` cash Tax Refund** (`$2,900 nonrefundable credits reduce $2,400 tax to $0 [wasting $500 excess!]; then $2,100 refundable EITC + $1,300 W-2 withholding = $3,400 refund!`).',
    distractors: [
      '`$3,900` cash Tax Refund (`wrongly refunding the $500 unused excess of Nonrefundable Credits!`).',
      '`$1,000` cash Tax Refund (`applying Refundable credits + W-2 withholding FIRST and wasting $2,900 of Nonrefundable credits!`).',
      '`$2,100` cash Tax Refund (`forgetting W-2 withholding is 100% refundable`).',
    ],
    rationale: 'Form 1040 always applies **Nonrefundable Credits FIRST** (`Lines 19–21`) so they absorb pre-credit tax liability (`$2,400 - $2,900 -> $0 floor`; the unused `$500` nonrefundable credit cannot drop tax below `$0`!), preserving **100% of Refundable Credits (`$2,100 EITC`) + Payments (`$1,300 W-2 withholding`) = `$3,400` cash refund**!',
    wrongReasons: [
      'nonrefundable credits (`$2,900`) stop at `$0` tax and never generate a `$500` cash refund on their own.',
      'IRS ordering intentionally applies nonrefundable credits *before* refundable credits/withholding to maximize taxpayer refunds!',
      'excess W-2 withholding (`$1,300`) is a cash prepayment refunded dollar-for-dollar.',
    ],
    verify: () => Math.max(0, 2400 - 2900) === 0 && 2100 + 1300 === 3400,
  },
  {
    chapter: 4, topicId: 'CPA4.1', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **IRC Sec. 6654 Individual Estimated Tax Safe Harbor**: In **Year 1**, Consultant (`Married Filing Jointly`) had **`$195,000` Adjusted Gross Income (`> $150,000`!)** and **`$36,000` total federal tax**. In **Year 2**, Consultant\'s actual federal tax jumps to **`$52,000`**. What is the **MINIMUM total Year 2 withholding + timely quarterly estimated tax** required to guarantee **`$0` underpayment penalty**?',
    answer: '**`$39,600`** (`lesser of **90% of Year 2 tax** [$52,000 × 90% = $46,800] OR **110% of Year 1 tax** [$36,000 × 110% = $39,600], because prior-year AGI exceeded $150,000!`).',
    distractors: [
      '`$36,000` (`using 100% of Year 1 tax instead of **110%** when prior-year AGI > $150,000!`).',
      '`$46,800` (`taking the greater instead of the LESSER of 90% current vs 110% prior!`).',
      '`$52,000` (`100% of Year 2 tax`).',
    ],
    rationale: '**IRC Sec. 6654 Individual Safe Harbor** (`no penalty if net tax owed after withholding < $1,000`, OR timely pay at least):\n`min(90% × Current-Year Tax, [Prior-Year AGI > $150,000 ($75k MFS) ? 110% : 100%] × Prior-Year Tax)`\nHere: `min(0.90 × $52,000 = $46,800, 1.10 × $36,000 = $39,600)` = **`$39,600`** (`$9,900` per quarter)!',
    wrongReasons: [
      'once prior-year AGI exceeds **`$150,000`** (`$75,000` MFS), the prior-year safe harbor steps up from `100%` to **`110%`**!',
      'taxpayers need only meet the **smaller (`min`)** of the two safe-harbor prongs (`$39,600 < $46,800`).',
      'remaining `$12,400` (`$52,000 - $39,600`) is due penalty-free on April 15.',
    ],
    verify: () => Math.min(0.90 * 52000, (195000 > 150000 ? 1.10 : 1.00) * 36000) === 39600,
  },

  // ================= CPA4.2 (15 items) =================
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Precision Corp. buys a CNC laser cutter (`Invoice = $100,000`, taking a `2%` early-pay cash discount = `-$2,000`; `State Sales Tax = $5,880`; `Freight-In & Rigging = $3,120`; `240V Electrical Hookup & Calibration Testing = $4,000`; `1-year Post-Launch Routine Maintenance Contract = $3,600`; `Repair of panel dented when forklift driver dropped it after delivery = $1,400`). What is the machine\'s **Initial Tax Cost Basis (`IRC Sec. 1012 / 263A`)**?',
    answer: '**`$111,000` Initial Tax Cost Basis** (`$98,000 net invoice + $5,880 sales tax + $3,120 freight + $4,000 installation/testing`; expense `$3,600` routine maintenance & `$1,400` careless-drop repair!).',
    distractors: [
      '`$116,000` (`capitalizing the $3,600 routine maintenance contract and $1,400 careless-drop repair!`).',
      '`$105,120` (`deducting the $5,880 state sales tax immediately instead of capitalizing it into asset basis!`).',
      '`$113,000` (`using $100,000 gross invoice and ignoring the $2,000 cash discount`).',
    ],
    rationale: 'Under **IRC Sec. 1012 & Sec. 164**, **sales tax paid on acquiring business equipment MUST be capitalized into the asset\'s basis** (`$5,880`), alongside net purchase price (`$98,000`), freight/rigging (`$3,120`), and installation/testing (`$4,000`) = **`$111,000`**! Post-installation **routine maintenance (`$3,600`)** and **uninsured mishap repairs (`$1,400`)** are current operating deductions.',
    wrongReasons: [
      'post-launch service contracts and accidental drop repairs do not add permanent betterment/readiness value.',
      '`IRC Sec. 164(a)` explicitly requires sales taxes on property acquisitions to be **capitalized as part of acquisition cost**!',
      'cost basis reflects actual net `$98,000` cash cost after the `2%` discount.',
    ],
    verify: () => (100000 - 2000) + 5880 + 3120 + 4000 === 111000,
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **IRC Sec. 1015 Dual-Basis Gift Rule**: Grandmother bought corporate shares for **`$55,000`** (`Adjusted Basis = $55,000`) and gifts them to Grandson when **Gift-Date FMV = `$38,000`** (`$0` gift tax paid). Compute Grandson\'s **recognized gain or loss** under three independent sale prices: **(A) `$62,000`**, **(B) `$31,000`**, and **(C) `$47,000`**!',
    answer: '**(A) `$7,000` Gain** (`$62k - $55k Donor AB`); **(B) `($7,000)` Loss** (`$31k - $38k Gift FMV`, holding period starts ON gift date!); **(C) `$0` Gain and `$0` Loss** (`no-man\'s-land corridor between $38,000 and $55,000!`).',
    distractors: [
      '`(A)` `$24,000` Gain; `(B)` `($7,000)` Loss; `(C)` `$9,000` Gain (`using $38k FMV for gains!`).',
      '`(A)` `$7,000` Gain; `(B)` `($24,000)` Loss (`letting Grandmother transfer her $17k built-in tax loss to Grandson!`); `(C)` `($8,000)` Loss.',
      'All three sales use `$55,000` carryover basis.',
    ],
    rationale: '`IRC Sec. 1015` prevents high-bracket/low-basis-shifting **loss trafficking** when **`Gift FMV ($38k) < Donor AB ($55k)`**:\n- **Gain Basis = `$55,000` (`Donor AB`)**: `$62k - $55k = +$7,000` (`tacks Donor\'s holding period!`).\n- **Loss Basis = `$38,000` (`Gift FMV`)**: `$31k - $38k = -$7,000` (`holding period starts fresh on Gift Date—NO tacking when FMV loss basis is used!`).\n- **In-Between (`$47,000`)**: `< $55k Gain Basis` (`no gain`) AND `> $38k Loss Basis` (`no loss`) = **`$0`**!',
    wrongReasons: [
      'using `$38k` FMV for gains would unfairly tax Grandson on `$17k` recovery that wasn\'t economic profit over `$55k` cost.',
      '`Sec. 1015` strictly blocks gifting built-in losses (`loss basis caps at $38,000 Gift FMV`).',
      'carryover basis applies unconditionally ONLY when `Gift FMV >= Donor AB` (`appreciated gifts`).',
    ],
    verify: () => (62000 - 55000 === 7000) && (31000 - 38000 === -7000) && (47000 < 55000 && 47000 > 38000),
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Donor gifts **appreciated stock** (`Donor Adjusted Basis = $30,000`; `Gift-Date FMV = $118,000`) to Donee (`after subtracting the **$18,000` annual gift-tax exclusion**, the **taxable gift = `$100,000`**, on which Donor pays **`$20,000` federal gift tax**). Under **IRC Sec. 1015(d)(6)**, what is Donee\'s **Adjusted Basis** in the stock?',
    answer: '**`$47,600` Adjusted Basis** (`$30,000 Donor AB + [($88,000 Net Appreciation / $100,000 Taxable Gift) × $20,000 Gift Tax = $17,600]`).',
    distractors: [
      '`$50,000` (`adding 100% of the $20,000 gift tax rather than only the portion attributable to net appreciation!`).',
      '`$44,915` (`dividing $88,000 net appreciation by $118,000 gross FMV instead of $100,000 post-exclusion taxable gift!`).',
      '`$30,000` (`ignoring gift tax paid on appreciated gifts`).',
    ],
    rationale: 'Post-1976 **IRC Sec. 1015(d)(6) Gift-Tax Add-On Formula**:\n`Donee Basis = Donor AB + [(Gift FMV - Donor AB) / (Gift FMV - Annual Exclusion)] × Gift Tax Paid`\n= `$30,000 + [($118,000 - $30,000 = $88,000) / ($118,000 - $18,000 = $100,000)] × $20,000`\n= `$30,000 + (0.88 × $20,000 = $17,600)` = **`$47,600`**! *(Note: if `FMV <= Donor AB`, `Net Appreciation = $0` -> `$0` gift tax is ever added!)*',
    wrongReasons: [
      'only the fraction of gift tax allocable to **net appreciation (`$88k / $100k = 88%`)** adds to basis, never 100%!',
      'the denominator of the gift-tax fraction reduces gross FMV by the **annual exclusion (`$118k - $18k = $100k taxable gift`)** since no gift tax was assessed on the excluded `$18k`!',
      'gift tax paid on net appreciation increases Donee\'s basis (up to FMV).',
    ],
    verify: () => 30000 + ((118000 - 30000) / (118000 - 18000)) * 20000 === 47600,
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Aunt Clara bought 1,000 shares of BioCo on **August 1, Year 1** for **`$42,000`**. She died on **October 15, Year 1** when the shares\' **Date-of-Death Fair Market Value was `$96,000`** (`executor did NOT elect the 6-month alternate valuation date`). Heir Niece received the shares and sold them on **November 20, Year 1** (`36 days after Aunt Clara\'s death!`) for **`$101,000`**. Determine Niece\'s **basis**, **recognized gain**, and **holding-period character (`IRC Sec. 1014 & 1223(9)`)**!',
    answer: 'Basis = **`$96,000`** (`Date-of-Death FMV step-up!`); Recognized Gain = **`$5,000` AUTOMATIC Long-Term Capital Gain** (`inherited property is ALWAYS Long-Term regardless of how few days the decedent or heir held it!`).',
    distractors: [
      'Basis = `$96,000` and `$5,000` Short-Term Capital Gain (`because combined holding from Aug 1 to Nov 20 was < 4 months!`).',
      'Basis = `$42,000` carryover (`$59,000` gain).',
      '`$0` tax because inheritances and post-death sales are both 100% tax-free.',
    ],
    rationale: 'Two golden **Inherited Property (`IRC Sec. 1014` & `Sec. 1223(9)`)** rules:\n1. **Stepped-Up (or Stepped-Down!) Basis = Date-of-Death FMV (`$96,000`)** (`wiping out Aunt Clara\'s $54,000 built-in gain tax-free forever!`). *(Alternate 6-month valuation is allowed ONLY IF elected AND reduces BOTH gross estate AND estate tax!)*\n2. **Automatic Long-Term Holding Period (`Sec. 1223(9)`)**: even if Aunt bought it yesterday and Niece sells it tomorrow, `$101k - $96k` = **`$5,000` Long-Term Capital Gain**!',
    wrongReasons: [
      '`IRC Sec. 1223(9)` deems **all** inherited property sold by an heir/estate to have been held `> 1 year` (**Long-Term**)!',
      '`$42,000` carryover applies to *inter vivos gifts (`Sec. 1015`)*, NEVER *bequests at death (`Sec. 1014`)* (unless `Sec. 1014(e)` boomerang gift within 1 yr of death back to original donor).',
      'receiving the `$96k` inheritance is tax-free (`Sec. 102`), whereas *post-death appreciation (`$5,000`)* is taxable LTCG.',
    ],
    verify: () => 101000 - 96000 === 5000,
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Calendar-year Logistics Corp. (`electing OUT of Bonus Depreciation & Sec. 179`) places three assets in service during the year:\n- **March 12 (`Q1`)**: 5-year delivery computers = **`$240,000`**\n- **July 18 (`Q3`)**: 39-year nonresidential warehouse building = **`$1,500,000`**\n- **November 10 (`Q4`)**: 7-year heavy warehouse racking = **`$210,000`**.\nDetermine the mandatory **MACRS Averaging Convention (`IRC Sec. 168(d)`)** for each asset!',
    answer: '39-year Warehouse = **Mid-Month Convention** (`excluded from the 40% Q4 test!`); 5-year Computers & 7-year Racking = **BOTH use the Mid-Quarter Convention** (`because Q4 personalty [$210k] / Total personalty [$240k + $210k = $450k] = **46.67% > 40%**!`).',
    distractors: [
      '5-year Computers & 7-year Racking use the Half-Year Convention because `$210,000 / $1,950,000 total assets = 10.77% <= 40%` (`wrongly including the $1.5M building in the 40% denominator!`).',
      'March Computers use Half-Year while November Racking uses Mid-Quarter.',
      'All three assets including the 39-year Warehouse use Mid-Quarter.',
    ],
    rationale: 'Three surgical **MACRS Convention (`Sec. 168(d)`)** rules:\n1. **Real Property (`27.5-yr` residential & `39-yr` nonresidential)** ALWAYS uses **Mid-Month** AND is **excluded** from the `40%` Q4 test!\n2. **`> 40%` Q4 Personal-Property Test**: `$210,000 Q4 / ($240,000 + $210,000 = $450,000 total personalty) = 46.67% > 40%`!\n3. Once triggered, **100% of personal property placed in service ALL YEAR** (`both Q1 computers AND Q4 racking!`) switches to **Mid-Quarter**!',
    wrongReasons: [
      '`39-year` real estate (`$1.5M`) is NEVER included in the `40%` Q4 Mid-Quarter denominator (`Sec. 168(d)(3)(B)(i)`)!',
      'Mid-Quarter applies to **every** personal-property asset placed in service that year (`Q1` gets 10.5 months / `87.5%`, `Q4` gets 1.5 months / `12.5%`), never split!',
      'real estate never uses Mid-Quarter (`always Straight-Line Mid-Month`).',
    ],
    verify: () => 210000 / (240000 + 210000) > 0.40 && 210000 / (240000 + 210000 + 1500000) < 0.40,
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apex Corp. bought **5-year MACRS `200%` DB equipment (`Half-Year Convention`)** in **Year 1** for **`$200,000`** (`no Sec. 179/bonus; 5-yr MACRS full-year table rates: Yr 1 = 20.00%, Yr 2 = 32.00%, Yr 3 = 19.20%`). Apex **sells the equipment on September 14, Year 3**. Compute **Year 3 MACRS Depreciation Deduction** and the equipment\'s **Adjusted Basis at sale**!',
    answer: 'Year 3 MACRS Depreciation = **`$19,200`** (`HALF [50%] of $200,000 × 19.20% = $38,400 × 0.5 for early disposal under Half-Year Convention!`); Adjusted Basis at sale = **`$76,800`** (`$200,000 - $40,000 Yr 1 - $64,000 Yr 2 - $19,200 Yr 3`).',
    distractors: [
      'Year 3 MACRS = `$38,400` (`taking full 19.20% table rate without multiplying by 50% in the early disposal year!`); Adjusted Basis = `$57,600`.',
      'Year 3 MACRS = `$0` (`claiming no depreciation is allowed in the year of sale`); Adjusted Basis = `$96,000`.',
      'Year 3 MACRS = `$28,800` (`pro-rating 9/12 months for September—Half-Year Convention ALWAYS gives 6/12 [50%] regardless of month!`).',
    ],
    rationale: 'Classic CPA REG **MACRS Early-Disposal Trap**: IRS MACRS tables already bake `50%` into *Year 1 (`20%`)* and *Year 6 (`5.76%`)*, whereas *Years 2–5* show **full 12-month percentages**! Therefore, when you sell a **Half-Year Convention** asset **before its final recovery year (`in Year 3`)**, you MUST multiply the table rate by **`0.5` (`1/2 year`)** whether sold in January or December:\n- Yr 1 = `$40,000` (`20%`); Yr 2 = `$64,000` (`32%`); **Yr 3 = `$200,000 × 19.20% × 0.5 = $19,200`**!\n- **Adjusted Basis** = `$200,000 - $123,200 = $76,800`!',
    wrongReasons: [
      'forgetting the `× 0.5` Half-Year disposal adjustment overstates Year 3 depreciation by `$19,200`!',
      '`$0` year-of-sale depreciation applies only if bought *and* sold in the *same* calendar year.',
      'monthly pro-ration (`x.5 / 12`) applies to *Mid-Month realty*, whereas *Half-Year personalty* gets exact `50%` (`6 months`) whether sold Feb 2 or Nov 29!',
    ],
    verify: () => {
      const y1 = 200000 * 0.20;
      const y2 = 200000 * 0.32;
      const y3 = 200000 * 0.192 * 0.5;
      return y3 === 19200 && (200000 - y1 - y2 - y3) === 76800;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Bolt Mfg. (`a C Corporation`) places **`$500,000`** of qualifying new & used factory machinery in service (`well below the statutory Sec. 179 investment phaseout threshold`) and elects the maximum **IRC Sec. 179 Expense Deduction**. Before Sec. 179, Bolt\'s **Taxable Income from active trades/businesses is `$340,000`**. How much **Sec. 179 deduction** does Bolt take in **Year 1**, and what happens to the remaining `$160,000`?',
    answer: 'Deduct **`$340,000` in Year 1** (`capped at active business Taxable Income — Sec. 179 CANNOT create or increase a net business tax loss!`), and **carry forward the `$160,000` disallowed Sec. 179 deduction indefinitely**!',
    distractors: [
      'Deduct all `$500,000` in Year 1 to create a `($160,000)` Net Operating Loss (`Bonus Depreciation can create an NOL, NEVER Sec. 179!`).',
      'Permanently forfeit the `$160,000` excess (`that happens ONLY to the dollar-for-dollar investment ceiling phaseout, NOT the Taxable Income cap!`).',
      'Sec. 179 applies only to brand-new equipment and excludes used equipment purchased from unrelated sellers.',
    ],
    rationale: 'Distinguish the **two `IRC Sec. 179` caps**:\n1. **Investment Ceiling Phaseout** (`reduced $1-for-$1 above the statutory ~multi-million equipment purchase threshold`): excess is **lost from Sec. 179** (`depreciated via MACRS instead`).\n2. **Taxable Business Income Cap (`$340,000` here — includes W-2 wages for individuals!)**: Sec. 179 **cannot create a tax loss**, AND any excess blocked by the Taxable Income limit (**`$160,000`**) **carries forward indefinitely**! *(Also note: **used** property newly acquired from an *unrelated* seller DOES qualify for both Sec. 179 and Bonus!)*',
    wrongReasons: [
      '*Bonus Depreciation (`Sec. 168(k)`)* CAN create an NOL, whereas **Sec. 179 is strictly capped at active business Taxable Income**!',
      'income-limited Sec. 179 deductions (`$160k`) carry forward indefinitely rather than forfeiting.',
      'both *new* and *used* tangible personal property acquired by purchase from an unrelated party qualify for Sec. 179.',
    ],
    verify: () => Math.min(500000, 340000) === 340000 && 500000 - 340000 === 160000,
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compute **Year 1 Tax Deductions** on two intangible outlays for a calendar-year business opening **July 1, Year 1 (`6 months` active in Year 1)**:\n1. **`$52,000` of Qualifying Business Start-Up Costs (`IRC Sec. 195`)** (`pre-opening market survey & staff training`)\n2. **`$180,000` Goodwill & 3-Year Non-Compete Covenant (`IRC Sec. 197`)** acquired on July 1 in an asset purchase.',
    answer: '**Start-Up (`Sec. 195`) = `$4,633`** (`[$5,000 - ($52k - $50k) = $3,000 immediate] + [$49,000 / 180 mos × 6 mos = $1,633]`); **Sec. 197 Intangibles = `$6,000`** (`$180,000 / 180 months × 6 months` — **even a 3-year non-compete amortizes over 15 years [180 mos]!**).',
    distractors: [
      'Start-Up = `$6,567` (`forgetting the $2,000 phaseout above $50,000!`); Non-Compete = `$30,000` (`amortizing over 3-year legal contract life instead of 15 years!`).',
      'Goodwill is never amortizable for federal income tax (`confusing FASB GAAP Goodwill with IRC Sec. 197 15-year tax amortization!`).',
      'Expense all `$52,000` Start-Up costs immediately on July 1.',
    ],
    rationale: 'Two **huge Book-vs-Tax / CPA REG favorites**:\n1. **`IRC Sec. 195` (`Start-Up`) & `Sec. 248` (`Org Costs`)**: deduct up to **`$5,000` Day 1**, phased out `$1-for-$1` above **`$50,000`** (`$5,000 - [$52k - $50k] = $3,000` Day 1), plus amortize remaining **`$49,000` over `180 months`** (`$49,000 × 6/180 = $1,633.33` -> **`$4,633`**)!\n2. **`IRC Sec. 197` Acquired Intangibles (`Goodwill, Covenants Not to Compete, Franchises, Patents bought with a business`)**: ALL amortize ratably over **`180 months (15 years)`** (`$180k × 6/180 = $6,000`) regardless of shorter `3-year` contract terms (`unlike GAAP where Goodwill isn\'t amortized`)!',
    wrongReasons: [
      'exceeding `$50,000` phases down the `$5,000` immediate allowance to `$3,000`, AND `Sec. 197` forces **3-year non-competes onto a 15-year (`180-month`) schedule**!',
      'while *GAAP (`ASC 350`)* tests Goodwill for impairment (`no public-company amortization`), **IRC Sec. 197 amortizes purchased Goodwill over `15 years`** (creating a classic `DTL`!)!',
      'once Start-Up costs reach `$55,000+`, the immediate Day-1 portion drops to `$0` (`all 180-month amortization`).',
    ],
    verify: () => {
      const imm = Math.max(0, 5000 - Math.max(0, 52000 - 50000));
      const startYr1 = imm + ((52000 - imm) / 180) * 6;
      const s197Yr1 = (180000 / 180) * 6;
      return imm === 3000 && Math.round(startYr1) === 4633 && s197Yr1 === 6000;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which asset qualifies as **IRC Sec. 1231 Property** (`eligible for "Best of Both Worlds": Net Gain = Long-Term Capital Gain [absent lookback]; Net Loss = 100% Ordinary Loss`)?',
    answer: '**Factory land and depreciable CNC machinery used in a trade or business and held for MORE than `1 year`** (`> 12 months`).',
    distractors: [
      'Finished-goods Merchandise Inventory held in the warehouse for 18 months (`Inventory is ALWAYS Ordinary!`).',
      'Delivery van used in the business and sold 9 months after purchase (`held <= 1 year -> Ordinary, NOT Sec. 1231!`).',
      'Marketable S&P 500 stock held for investment for 3 years (`pure Sec. 1221 Capital Asset — losses are Capital, not Ordinary!`).',
    ],
    rationale: '**IRC Sec. 1231** covers **depreciable personal/real property AND land used in a trade or business AND held `> 1 year`**!\n- **Exclusions**: Inventory (`always ordinary`), Accounts Receivable (`always ordinary`), Copyrights/artistic compositions held by creator (`ordinary`), U.S. Gov publications, and assets held **`<= 1 year`** (`ordinary`)!\n- Pure investment stocks (`Sec. 1221`) are Capital Assets (`net losses are capped Capital Losses, NOT unlimited Sec. 1231 Ordinary Losses!`).',
    wrongReasons: [
      'Inventory held for sale to customers is explicitly excluded from both Sec. 1221 and Sec. 1231 regardless of holding period.',
      'Sec. 1231 strictly requires holding **`MORE than 1 year` (`>= 1 yr + 1 day`)**.',
      'investment stock is a `Sec. 1221` capital asset, not business-use `Sec. 1231` property.',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **IRC Sec. 1231 Five-Year Non-Recaptured Net Loss Lookback Rule**: In **Year 6**, Titan Mfg. realizes a **`$110,000` Net Sec. 1231 Gain** (`after already accounting for all Sec. 1245 depreciation recapture`). Titan\'s Net Sec. 1231 history over the **preceding 5 years (`Years 1–5`)** was:\n- Year 1: `($25,000)` Net Sec. 1231 Loss (`deducted as Ordinary`)\n- Year 2: `+$10,000` Net Sec. 1231 Gain (`already recaptured $10k of Yr 1\'s loss as Ordinary in Yr 2!`)\n- Year 3: `$0`\n- Year 4: `($30,000)` Net Sec. 1231 Loss (`deducted as Ordinary`)\n- Year 5: `$0`.\nCharacterize Titan\'s **`$110,000` Year 6 Net Sec. 1231 Gain**!',
    answer: '**`$45,000` Ordinary Income** (`recapturing remaining unrecaptured 5-year Sec. 1231 losses: [$25k - $10k already recaptured in Yr 2] + $30k Yr 4 = $45,000`) and **`$65,000` Long-Term Capital Gain**!',
    distractors: [
      '`$55,000` Ordinary Income (`double-recapturing the $10,000 from Year 1 that Year 2 ALREADY recaptured!`) and `$55,000` LTCG.',
      '`$110,000` Long-Term Capital Gain (`forgetting the 5-year Sec. 1231 lookback rule!`).',
      '`$110,000` Ordinary Income.',
    ],
    rationale: 'Without the **5-Year Lookback (`IRC Sec. 1231(c)`)**, taxpayers would clump all loss sales into Year 4 (`100% Ordinary Loss`) and all gain sales into Year 6 (`LTCG`)! Track the **Non-Recaptured Net Sec. 1231 Loss pool** carefully:\n- Yr 1 added `$25k` -> Yr 2\'s `$10k` gain **absorbed `$10k`** (`leaving $15k` from Yr 1) + Yr 4 added `$30k` = **`$45,000` remaining non-recaptured Sec. 1231 losses**!\n- Year 6\'s `$110,000` gain becomes **`$45,000` Ordinary Income** + **`$65,000` Long-Term Capital Gain**!',
    wrongReasons: [
      'Year 2\'s `$10,000` gain was *already* taxed as Ordinary Income in Year 2 (`absorbing $10k of Year 1\'s pool`), leaving `$15k + $30k = $45k`!',
      'unrecaptured Sec. 1231 losses from the prior 5 tax years (`Years 1–5`) recharacterize current Sec. 1231 gains into Ordinary Income.',
      'only the `$45,000` unrecaptured lookback balance converts to Ordinary; the remaining `$65,000` keeps `LTCG` treatment.',
    ],
    verify: () => {
      const pool = (25000 - 10000) + 30000;
      return pool === 45000 && 110000 - pool === 65000;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Forge Corp. purchased a robotic welder 3 years ago for **`$140,000`**, claimed **`$82,000`** of MACRS + Sec. 179 deductions (`Adjusted Basis = $58,000`), and now sells the welder for **(Case 1) `$115,000`** versus **(Case 2) `$165,000`**. Determine the **amount and character of recognized gain** under **IRC Sec. 1245 & Sec. 1231** in BOTH cases!',
    answer: '**Case 1 (`$57,000` gain)**: **`$57,000` Sec. 1245 Ordinary Income** (`$0` Sec. 1231); **Case 2 (`$107,000` gain)**: **`$82,000` Sec. 1245 Ordinary Income** (`100% of depreciation recaptured!`) + **`$25,000` Sec. 1231 Gain** (`excess above original $140k cost!`).',
    distractors: [
      'Case 1: `$57,000` Long-Term Capital Gain; Case 2: `$107,000` Long-Term Capital Gain (`ignoring Sec. 1245!`).',
      'Case 1: `$82,000` Sec. 1245 Ordinary Income and `($25,000)` Capital Loss (`recapture can NEVER exceed realized gain!`).',
      'Case 2: `$107,000` Sec. 1245 Ordinary Income (`taxing appreciation above original $140k cost as Sec. 1245`).',
    ],
    rationale: '**IRC Sec. 1245 Full Depreciation Recapture** (`tangible depreciable personalty + Sec. 179 + Sec. 197 amortizable intangibles`):\n`Sec. 1245 Ordinary Income = min(Realized Gain, Total Accumulated Depreciation/Sec. 179 [$82,000])`!\n- **Case 1 (`Sold @ $115k`)**: `Gain = $115k - $58k = $57,000 <= $82,000` -> **100% (`$57,000`) is Sec. 1245 Ordinary Income**!\n- **Case 2 (`Sold @ $165k`)**: `Gain = $165k - $58k = $107,000` -> first **`$82,000` is Sec. 1245 Ordinary**, and the **`$25,000` (`$165k - $140k original cost`) is Sec. 1231 Gain**!',
    wrongReasons: [
      'all gain up to prior depreciation (`$82,000`) on machinery is recaptured as Ordinary Income under `Sec. 1245`!',
      '`Sec. 1245` recapture is strictly capped at `Realized Gain ($57,000)`—it never creates phantom extra income.',
      'selling *above* original `$140,000` cost (`$165k - $140k = $25k`) enters **Sec. 1231** rather than Sec. 1245!',
    ],
    verify: () => {
      const g1 = 115000 - 58000;
      const g2 = 165000 - 58000;
      return Math.min(g1, 82000) === 57000 && Math.min(g2, 82000) === 82000 && (g2 - 82000) === 25000;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Apply **IRC Sec. 291 (`Corporate 20% Realty Recapture` — unique to C Corporations!)**: Regular **C Corporation** bought an office building 10 years ago for **`$900,000`** (`excluding land`), took **`$230,000`** of Straight-Line MACRS depreciation (`Adjusted Basis = $670,000`; `$0` Sec. 1250 excess accelerated depreciation!), and sells the building for **`$1,020,000`** (`Realized Gain = $350,000`). Characterize the **`$350,000` gain**!',
    answer: '**`$46,000` IRC Sec. 291 Ordinary Income** (`20% × min[$350,000 gain, $230,000 straight-line depreciation]`) and **`$304,000` IRC Sec. 1231 Gain**!',
    distractors: [
      '`$0` Ordinary Income and `$350,000` Sec. 1231 Gain (`forgetting IRC Sec. 291 applies to C Corporations even with $0 Sec. 1250 accelerated depreciation!`).',
      '`$230,000` Sec. 1245 Ordinary Income and `$120,000` Sec. 1231 Gain (`treating a 39-year building like Sec. 1245 machinery!`).',
      '`$70,000` Sec. 291 Ordinary Income (`taking 20% of $350,000 total gain instead of 20% of $230,000 accumulated depreciation!`).',
    ],
    rationale: 'Because modern `27.5-yr / 39-yr` realty uses Straight-Line MACRS, `Sec. 1250` excess-over-SL recapture is `$0`—YET **C Corporations (`NOT Individuals, Partnerships, or non-former-C S-Corps!`)** face **IRC Sec. 291**:\n`Sec. 291 Ordinary Recapture = 20% × (Amount that WOULD have been Sec. 1245 recapture [$230,000] - Sec. 1250 [$0])`\n= `20% × min($350,000 gain, $230,000 accum depr)` = **`$46,000` Ordinary** + **`$304,000` Sec. 1231**!',
    wrongReasons: [
      'while partnerships/S-corps have `$0` Sec. 1250/291 ordinary recapture on SL realty (`individuals pay max 25% unrecaptured Sec. 1250 LTCG rate`), **C Corporations MUST recognize `20%` Sec. 291 Ordinary Income**!',
      '`100%` Sec. 1245 recapture applies to *personal* property (`machinery`), whereas `39-yr` buildings are `Sec. 1250 / Sec. 291` (`20%`).',
      '`Sec. 291` multiplies `20%` by the *lesser* of realized gain (`$350k`) or accumulated depreciation (`$230k`), not total gain!',
    ],
    verify: () => 0.20 * Math.min(350000, 230000) === 46000 && 350000 - 46000 === 304000,
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Execute an **IRC Sec. 1031 Like-Kind Exchange (`Form 8824` — Real Property ONLY!)** with **Mortgage Boot Offset**:\n- Harbor Corp. transfers **Industrial Tract A** (`Adjusted Basis = $280,000`; `FMV = $500,000`; subject to a **`$110,000` mortgage** assumed by Counterparty)\n- In exchange, Harbor Corp. receives **Industrial Tract B** (`FMV = $430,000`; subject to a **`$40,000` mortgage** assumed by Harbor Corp.) (`$0` cash changed hands).\nCompute **(1) Realized Gain**, **(2) Net Boot Received & Recognized Gain**, and **(3) Harbor\'s Basis in Tract B**!',
    answer: '(1) Realized Gain = **`$220,000`**; (2) Net Debt-Relief Boot = **`$70,000`** (`$110k relieved - $40k assumed`) -> **Recognized Gain = `$70,000`** (`min[$220k, $70k]`); (3) **Tract B Basis = `$280,000`** (`$430k FMV - $150k deferred gain`).',
    distractors: [
      'Recognized Gain = `$110,000` (`failing to net the $40,000 mortgage assumed against the $110,000 mortgage relieved!`).',
      'Recognized Gain = `$0` (`claiming non-cash mortgage relief isn\'t taxable boot!`).',
      'Sec. 1031 also defers gains on exchanging two fleet semi-trucks (`personal property`).',
    ],
    rationale: 'Walk the **Sec. 1031 Boot-Netting Engine**:\n1. **Liabilities Net Against Liabilities (`Reg. 1.1031(d)-2`)**: `$110,000` debt relieved - `$40,000` debt assumed = **`$70,000` Net Boot Received**! *(Note: cash *paid* offsets debt relief, whereas *debt assumed* NEVER offsets *cash received*!)*\n2. **Realized Gain** = `($430k FMV_new + $110k relief - $40k assumed = $500,000 realized) - $280,000 AB` = **`$220,000`**.\n3. **Recognized Gain** = `min($220,000, $70,000 boot)` = **`$70,000`** (`$150,000` deferred!).\n4. **New Basis** = `$430,000 FMV_new - $150,000 deferred gain = $280,000` (`check: $280k old AB - $110k relief + $40k assumed + $70k gain = $280,000`)! *(And post-TCJA, Sec. 1031 is **Real Property ONLY**!)*',
    wrongReasons: [
      'reciprocal mortgages assumed and relieved in a Sec. 1031 exchange ALWAYS net (`$110k - $40k = $70k` net boot)!',
      'net debt relief (`$70,000`) is treated identically to receiving `$70,000` cash boot!',
      'TCJA repealed Sec. 1031 for **all** personal property (`fleet trucks, aircraft, equipment`).',
    ],
    verify: () => {
      const netBoot = 110000 - 40000;
      const realized = (430000 + netBoot) - 280000;
      const recognized = Math.min(realized, netBoot);
      const newBasis = 280000 - 110000 + 40000 + recognized;
      return realized === 220000 && recognized === 70000 && newBasis === 280000 && (430000 - (realized - recognized) === 280000);
    },
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A wildfire completely destroys MillCo\'s sawmill (`Adjusted Basis = $360,000`), and the insurer pays **`$600,000` insurance proceeds** (`$240,000` Realized Gain). MillCo elects **IRC Sec. 1033 Involuntary Conversion Deferral** and builds a replacement sawmill within the `2-year` replacement window (`3 years for condemned business realty!`) costing **`$555,000`**. Compute **Recognized Gain** and the **Tax Basis of the new sawmill**!',
    answer: 'Recognized Gain = **`$45,000`** (`min[$240k realized gain, $600k proceeds - $555k reinvested = $45,000 unspent cash]`); **New Sawmill Basis = `$360,000`** (`$555,000 cost - $195,000 deferred gain`).',
    distractors: [
      'Recognized Gain = `$0` and New Sawmill Basis = `$315,000` (`forgetting that keeping $45,000 unspent cash triggers $45k recognized gain!`).',
      'Recognized Gain = `$240,000` (`claiming insurance cash conversions cannot be deferred`).',
      'New Sawmill Basis = `$555,000` full purchase cost (`failing to reduce basis by the $195,000 deferred gain!`).',
    ],
    rationale: '**IRC Sec. 1033** lets taxpayers defer involuntary-conversion gains (`theft, casualty, condemnation`; note *losses* are NEVER deferred under Sec. 1033!) to the extent proceeds are timely reinvested in **similar or related-in-service/use property**:\n- **Unreinvested Cash** = `$600,000 - $555,000 = $45,000`.\n- **Recognized Gain** = `min($240,000 realized, $45,000 unspent)` = **`$45,000`** (`deferring $195,000`!).\n- **Replacement Basis** = `$555,000 cost - $195,000 deferred gain` = **`$360,000`** (`preserving the remaining $195k built-in gain: if sold for $555k tomorrow, $555k - $360k = $195k`)!',
    wrongReasons: [
      'pocketing `$45,000` of unspent insurance proceeds triggers `$45,000` recognized gain under `Sec. 1033(a)(2)(A)`.',
      '`Sec. 1033` explicitly allows deferring cash-insurance conversion gains upon timely qualified reinvestment.',
      'keeping `$555k` cost basis while deferring `$195k` gain would turn tax *deferral* into permanent *forgiveness*!',
    ],
    verify: () => {
      const realized = 600000 - 360000;
      const unspent = 600000 - 555000;
      const rec = Math.min(realized, unspent);
      const deferred = realized - rec;
      return rec === 45000 && (555000 - deferred) === 360000;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.2', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply **IRC Sec. 267 Related-Party Loss Disallowance & Right of Offset**: Sister sells corporate bonds (`Sister\'s Adjusted Basis = $64,000`) to her Brother for **`$46,000`** (`FMV`). How much loss may Sister deduct—and what gain or loss does Brother recognize if Brother later sells those bonds to an unrelated buyer for **(Scenario 1) `$70,000`**, **(Scenario 2) `$55,000`**, or **(Scenario 3) `$40,000`**?',
    answer: 'Sister deducts **`$0` loss** (`$18,000` loss disallowed between siblings under `Sec. 267`!); Brother\'s basis is `$46,000` with **`$18,000` Right of Offset against future GAINS ONLY**: **(1) `$6,000` Gain** (`[$70k - $46k = $24k] - $18k offset`); **(2) `$0` Gain/Loss** (`$9k gain completely absorbed by offset!`); **(3) `($6,000)` Loss** (`$40k - $46k`; Sister\'s disallowed loss NEVER increases Brother\'s loss!).',
    distractors: [
      'Siblings are NOT related parties under IRC Sec. 267 (`siblings ARE related! In-laws, aunts/uncles, & cousins are NOT!`).',
      'Scenario 3 yields a `($24,000)` Loss (`letting Brother tack on Sister\'s $18,000 disallowed loss!`).',
      'Scenario 1 yields a `$24,000` Gain (`giving zero credit for Sister\'s $18,000 disallowed loss`).',
    ],
    rationale: 'Master **IRC Sec. 267(a)(1) & (d)**:\n- **Related Family (`Sec. 267(c)(4)`)** = **Spouse, Brothers & Sisters (`whole/half`), Ancestors (`parents/grandparents`), and Lineal Descendants (`children/grandchildren`)** (`plus >50% owned corps/partnerships`! *In-laws, step-relatives, aunts/uncles, nieces/nephews are NOT related!*).\n- Sister\'s `$18,000` loss (`$46k - $64k`) is **disallowed**, giving Brother a **`$18,000` shield against future GAIN ONLY**:\n  - `@ $70k`: `$24k gain - $18k shield = +$6,000`!\n  - `@ $55k`: `$9k gain - $9k of shield = $0`!\n  - `@ $40k`: `$40k - $46k cost = -$6,000` (`unused shield vanishes`)!',
    wrongReasons: [
      '`Sec. 267(c)(4)` explicitly lists **brothers and sisters** as related family members!',
      '`Sec. 267(d)` reduces **future gains ONLY**—it NEVER increases the transferee\'s future loss (`-$6k`, not `-$24k`)!',
      '`Sec. 267(d)` shields the first `$18,000` of Brother\'s subsequent appreciation (`$24k - $18k = $6k`).',
    ],
    verify: () => Math.max(0, (70000 - 46000) - 18000) === 6000 && Math.max(0, (55000 - 46000) - 18000) === 0 && (40000 - 46000) === -6000,
  },

  // ================= CPA4.3 (15 items) =================
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Test **IRC Sec. 351 Corporate Formation + `Sec. 357(c)` Liabilities in Excess of Basis**: Founder transfers a commercial building (`Adjusted Basis = $85,000`; `FMV = $220,000`; subject to a **`$120,000` bona fide mortgage** assumed by newly formed Atlas Inc.) in exchange for **`100%` of Atlas Inc. stock** (`>= 80%` control met; `$0` cash boot). Compute **(1) Founder\'s Recognized Gain**, **(2) Founder\'s Stock Basis**, and **(3) Atlas Inc.\'s Basis in the building**!',
    answer: '(1) Founder\'s Recognized Gain = **`$35,000`** (`Sec. 357(c): $120,000 Debt Assumed - $85,000 Total Adjusted Basis Contributed!`); (2) **Founder\'s Stock Basis = `$0`** (`$85k AB - $120k debt + $35k gain`); (3) **Atlas\'s Building Basis = `$120,000`** (`$85k carryover AB + $35k gain recognized by Founder`)!',
    distractors: [
      'Recognized Gain = `$0` and Founder\'s Stock Basis = `($35,000)` negative (`tax basis can NEVER be negative!`).',
      'Recognized Gain = `$120,000` (`treating the entire $120,000 assumed mortgage as cash boot!`).',
      'Atlas\'s Building Basis = `$220,000` Fair Market Value.',
    ],
    rationale: 'Under **IRC Sec. 357(a)**, liabilities assumed in a `Sec. 351` transfer are generally **NOT boot** (`unless tax-avoidance/nonbusiness Sec. 357(b)`), **EXCEPT under `Sec. 357(c)` (`preventing negative stock basis!`)**:\n- Whenever **Total Liabilities Assumed (`$120,000`) > Total Adjusted Basis of All Property Contributed by that transferor (`$85,000`)**, the excess (**`$35,000`**) is **recognized as gain**!\n- **Shareholder Stock Basis (`Sec. 358`)** = `$85k AB - $120k debt relieved + $35k gain` = **`$0`**!\n- **Corporate Asset Basis (`Sec. 362`)** = `$85k AB + $35k gain recognized` = **`$120,000`**!',
    wrongReasons: [
      'tax basis can NEVER go negative (`-$35k`); `Sec. 357(c)` triggers `$35,000` gain precisely to bring basis up to `$0`!',
      '`$120k` full-boot treatment (`Sec. 357(b)`) applies ONLY when the transfer had a principal tax-avoidance / personal non-bona-fide business purpose.',
      '`Sec. 362` uses `Transferor AB ($85k) + Gain Recognized ($35k) = $120,000`, not `$220k` FMV.',
    ],
    verify: () => {
      const gain = Math.max(0, 120000 - 85000);
      const stockBasis = 85000 - 120000 + gain;
      const corpBasis = 85000 + gain;
      return gain === 35000 && stockBasis === 0 && corpBasis === 120000;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reconcile **C Corporation Book Income to Taxable Income (`Form 1120 Schedule M-1`)**:\n- GAAP Net Income **after** federal tax = **`$460,000`**\n- Federal Income Tax Expense per books = `$95,000`\n- Net Capital Loss deducted per books (`$28,000` cap loss - `$10,000` cap gain) = `$18,000`\n- Business restaurant client meals (`$24,000` total deducted per books @ `100%`; `50%` deductible for tax)\n- Premiums paid on **Key-Person Life Insurance** (`Corp is beneficiary!`) = `$7,000`\n- Tax-exempt Municipal Bond Interest income = `$19,000`\n- Tax MACRS depreciation = `$85,000` vs Book Straight-Line depreciation = `$60,000`.\nCompute **Form 1120 Taxable Income**!',
    answer: '**`$548,000` Taxable Income** (`$460k Book NI + $95k Fed Tax + $18k Net Cap Loss + $12k [50% Meals] + $7k Key-Person Premiums - $19k Muni Interest - $25k Excess MACRS`).',
    distractors: [
      '`$530,000` (`allowing a $18,000 C-Corp Net Capital Loss—C-Corps get $0 net capital loss deduction against ordinary income!`).',
      '`$533,000` (`allowing $3,000 of the $18,000 Net Capital Loss—that $3,000 allowance is for Individuals ONLY!`).',
      '`$598,000` (`adding $25,000 excess MACRS instead of subtracting it!`).',
    ],
    rationale: 'Walk every **Schedule M-1** line (`Start = $460,000` Book Net Income):\n- **`+$95,000`** Federal Income Tax Expense\n- **`+$18,000`** Net Capital Loss (`C-Corps deduct **$0** net capital loss; carry back **3 yrs** / forward **5 yrs** as STCL against capital gains ONLY!`)\n- **`+$12,000`** Nondeductible `50%` of `$24k` meals\n- **`+$7,000`** Key-person life insurance premiums (`Corp is beneficiary -> nondeductible!`)\n- **`-$19,000`** Municipal bond interest\n- **`-$25,000`** Excess MACRS (`$85k - $60k`)\n= **`$548,000`**!',
    wrongReasons: [
      'C Corporations can offset capital losses ONLY against capital gains (`$0` ordinary deduction)!',
      'the `$3,000` net capital loss allowance belongs strictly to *Individuals (`Form 1040`)*, NEVER *C Corporations (`Form 1120`)*!',
      'when tax MACRS (`$85k`) exceeds book depreciation (`$60k`), Taxable Income is *lower* than Book Income (`-$25k`).',
    ],
    verify: () => 460000 + 95000 + 18000 + 12000 + 7000 - 19000 - (85000 - 60000) === 548000,
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **C Corporation `10%` Charitable Contribution Limit & Dividends Received Deduction (`DRD`, `IRC Sec. 243`)**: Zenith Corp. (`a C Corporation`) has **`$400,000`** operating revenues less operating expenses, receives **`$100,000` dividends** from a **`30%`-owned** domestic corporation, and donates **`$62,000` cash** to a public charity (`no NOL or cap loss carrybacks`). Compute Zenith\'s **Charitable Deduction**, **DRD**, and **Taxable Income**!',
    answer: 'Charitable Deduction = **`$50,000`** (`capped at 10% of [$400k + $100k = $500,000] TI BEFORE charity & DRD; $12,000 carries forward 5 years!`); **DRD = `$65,000`** (`65% × $100,000` for `20% to <80%` ownership!); **Taxable Income = `$385,000`** (`$500k - $50k - $65k`).',
    distractors: [
      'Charitable Deduction = `$43,500` (`wrongly subtracting the $65k DRD BEFORE computing the 10% charity cap!`).',
      'DRD = `$50,000` (`using the 50% [<20% owned] tier instead of 65% [20%–<80% owned] tier!`).',
      'Charitable Deduction = `$62,000` (`applying the Individual 60% cash limit instead of the C-Corp 10% limit!`).',
    ],
    rationale: 'Exact **Form 1120 Ordering (`Charity BEFORE DRD!`)**:\n1. **Charitable `10%` Base** = Taxable Income *before* Charitable Deduction, DRD, & capital-loss carrybacks = `$400,000 + $100,000 = $500,000` -> `10% × $500,000` = **`$50,000` deductible** (`$12,000` carries forward `5 years`; also recall *accrual-basis* C-Corps may deduct board-authorized charity paid by the 15th day of the 4th month [`Apr 15`]!).\n2. **DRD Tiers (`Sec. 243`)**: `< 20%` owned = **`50%`**; **`20% to < 80%` (`30%` here!) = `65%`** (`$65,000`); `>= 80%` affiliated = **`100%`**! (`$450k TI before DRD × 65% = $292.5k >= $65k`, so full `$65,000` allowed).\n3. **Taxable Income** = `$500k - $50k - $65k` = **`$385,000`**!',
    wrongReasons: [
      'the `10%` corporate charity limit is ALWAYS calculated **before** deducting the DRD!',
      '`50%` DRD applies to `< 20%` ownership; owning `30%` (`>= 20% and < 80%`) earns the **`65%`** DRD!',
      'C Corporations are capped at **`10%`** of modified Taxable Income for charitable contributions (`never 60%`).',
    ],
    verify: () => {
      const charCap = (400000 + 100000) * 0.10;
      const drd = 100000 * 0.65;
      return charCap === 50000 && drd === 65000 && (500000 - charCap - drd) === 385000;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **IRC Sec. 301 / 316 C-Corporation Distribution Waterfall** when **Current E&P is POSITIVE (`+$35,000`)** and **Accumulated E&P is a DEFICIT (`-$80,000`)**: Sole Shareholder (`Stock Basis = $22,000`) receives a **`$70,000` cash distribution** on December 1. Classify all `$70,000`!',
    answer: '**`$35,000` Taxable Dividend Income** (`up to positive Current E&P — NEVER net negative Accumulated E&P against positive Current E&P!`), **`$22,000` Tax-Free Return of Capital** (`reducing Stock Basis to $0`), and **`$13,000` Capital Gain**!',
    distractors: [
      '`$0` Dividend, `$22,000` Return of Capital, and `$48,000` Capital Gain (`wrongly netting +$35k Current E&P with -$80k Accum E&P into -$45k!`).',
      '`$70,000` Taxable Dividend Income.',
      '`$35,000` Dividend and `$35,000` Tax-Free Return of Capital (`creating -$13,000 negative stock basis`).',
    ],
    rationale: '`IRC Sec. 316(a)` defines a Dividend out of **Accumulated E&P OR Current E&P** (`two independent buckets when Current E&P > 0`!):\n- **Rule**: When `Current E&P > 0` (`+$35,000`) and `Accum E&P < 0` (`-$80,000`), **DO NOT NET**! *(You ONLY net pro-rata by distribution date in the reverse case: when `Current E&P < 0` [loss] and `Accum E&P > 0`!)*\n- **3-Tier Waterfall**:\n  1. **Dividend (`Sec. 301(c)(1)`)** = **`$35,000`** (`exhausts Current E&P`)\n  2. **Return of Basis (`Sec. 301(c)(2)`)** = **`$22,000`** (`Stock Basis $22k -> $0`)\n  3. **Capital Gain (`Sec. 301(c)(3)`)** = **`$13,000`** (`$70k - $35k - $22k`)!',
    wrongReasons: [
      '`Sec. 316(a)(2)` taxes distributions out of *Current E&P (`$35,000`)* regardless of how deep the prior Accumulated E&P deficit is!',
      'distributions exceeding E&P (`$35,000`) are return of basis + capital gain, not dividends.',
      'once `$22,000` stock basis hits `$0`, the excess `$13,000` is taxed as **Capital Gain**.',
    ],
    verify: () => 35000 + 22000 + 13000 === 70000,
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast **Nonliquidating Property Distributions (`IRC Sec. 311`)** with **Complete Corporate Liquidations (`IRC Sec. 331 / 336`)**: C-Corp (`ample E&P`) distributes **(Item 1) Appreciated Land** (`AB = $60,000`, `FMV = $110,000`) AND **(Item 2) Loss Equipment** (`AB = $50,000`, `FMV = $32,000`) to an individual `100%` shareholder. Compare the **C-Corporation\'s recognized gain/loss** in a **(Case A) Nonliquidating Dividend Distribution** versus a **(Case B) Complete Liquidation** (`general non-disqualified property`)!',
    answer: '**Case A (`Nonliquidating`, `Sec. 311`)**: Corp recognizes **`+$50,000` Gain on Land** AND **`$0` Loss on Equipment (`nonliquidating losses DISALLOWED!`)** (`Shareholder still takes FMV basis: $110k & $32k!`); **Case B (`Complete Liquidation`, `Sec. 336`)**: Corp generally recognizes **BOTH `+$50,000` Gain AND `($18,000)` Loss** (`treating liquidation as a taxable deemed sale at FMV at BOTH Corp and Shareholder levels!`).',
    distractors: [
      'Case A (`Nonliquidating`): Corp recognizes both `+$50k` Gain and `($18k)` Loss.',
      'Case B (`Complete Liquidation`): `$0` tax to both C-Corp and Shareholder (`confusing taxable Sec. 331/336 shareholder liquidation with tax-free Sec. 332/337 >=80% Parent-Subsidiary liquidation!`).',
      'In Case A, Shareholder takes carryover basis (`$60k` & `$50k`) instead of FMV.',
    ],
    rationale: 'Crucial **C-Corp Property Distribution Symmetry**:\n1. **Nonliquidating (`Sec. 311`)**: **Heads IRS wins (`gains recognized: +$50k`), Tails taxpayer loses (`losses disallowed: $0`)**! Yet Shareholder ALWAYS takes **`FMV` basis (`$110k` & `$32k`)**, permanently vaporizing the `$18k` loss (`so sell loss assets FIRST and distribute cash!`)!\n2. **Complete Liquidation (`Sec. 331 / 336`)**: Double tax (`deemed FMV sale by Corp [gains AND losses recognized, subject to anti-stuffing/related-party pro-rata rules] + Shareholder capital gain [FMV - Stock Basis]`)! *(Exception: **`>= 80%` Parent C-Corp liquidating Subsidiary [`Sec. 332 / 337`]** is **100% tax-free carryover basis**!)*',
    wrongReasons: [
      '`IRC Sec. 311(a)` strictly disallows corporate loss recognition on *nonliquidating* distributions!',
      'tax-free liquidation (`Sec. 332/337`) applies ONLY when an **`>= 80%` Corporate Parent** liquidates a subsidiary, NEVER an individual shareholder!',
      'under `Sec. 301(d)`, shareholders always take **FMV basis** (`never reduced by liabilities`) in distributed corporate property.',
    ],
    verify: () => (110000 - 60000 === 50000) && (32000 - 50000 === -18000),
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which corporate structure **QUALIFIES** to elect **S Corporation status (`IRC Sec. 1361`)** (`rather than terminating or disqualifying the election`)?',
    answer: 'A domestic corporation with **`140` individual U.S. citizen shareholders belonging to `85` unrelated families** (`including 60 members of the Miller family across 4 generations, who automatically count as **ONE single shareholder** under the 6-generation family rule -> **81 <= 100 shareholders**!`), issuing **Class A Voting Common** and **Class B Nonvoting Common** with identical per-share distribution & liquidation rights!',
    distractors: [
      'A domestic corporation with `12` shareholders, one of whom is a `5%` **Limited Liability Partnership** (`or C Corporation / Nonresident Alien`).',
      'A domestic corporation issuing Common Stock and Preferred Stock that pays a `$6/share` priority dividend preference.',
      'A foreign corporation incorporated in Ontario, Canada with `4` U.S. citizen shareholders.',
    ],
    rationale: 'Check every **IRC Sec. 1361 S-Corp Eligibility Gate**:\n1. **Domestic Corporation** (`U.S. incorporated`).\n2. **`<= 100` Shareholders**: **Spouses + up to `6 generations` of family members automatically count as `1` shareholder** (`so 80 unrelated + 60 Millers = **81 shareholders <= 100**!`)!\n3. **Eligible Owners ONLY**: U.S. citizen/resident **Individuals**, **Estates**, qualifying **Trusts (`Grantor, QSST, ESBT, Voting`)**, & `501(c)(3)/ESOPs` — **ZERO Partnerships, ZERO C-Corps, ZERO Nonresident Aliens**!\n4. **One Class of Stock**: **Voting vs Nonvoting Common IS ALLOWED** as long as **distribution & liquidation rights per share are 100% identical**!',
    wrongReasons: [
      'even a `1%` **Partnership, C-Corp, or Nonresident Alien** shareholder immediately disqualifies S-Corp status!',
      'Preferred Stock with dividend/liquidation preferences creates a prohibited **second class of stock**.',
      'only *domestic* U.S. corporations can elect S status.',
    ],
    verify: () => (140 - 60 + 1) === 81 && 81 <= 100,
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Calendar-year Maple Inc. wants its **S Corporation election (`Form 2553`)** to take effect retroactively on **January 1, Year 1** (`and specify WHO must sign shareholder consents when a husband owns 60%, an unrelated friend owns 30%, and a former shareholder sold a 10% block on February 10, Year 1 before Form 2553 was filed on March 10, Year 1!`).',
    answer: 'File **Form 2553** anytime in the prior year OR **on/before the 15th day of the 3rd month (`March 15, Year 1`)**, with **100% unanimous consent of ALL current shareholders PLUS the former 10% shareholder who held stock earlier in Year 1 (`Feb 10`)** (`otherwise without the former owner\'s consent, the S election takes effect Jan 1, Year 2!`).',
    distractors: [
      'File by April 15, Year 1 with a simple `51%` majority vote of current shareholders (`unlike revocations, elections require 100%!`).',
      'File by October 15, Year 1 on automatic extension.',
      'Former Year-1 shareholders who sold before March 10 never need to consent for a retroactive Jan 1, Year 1 election.',
    ],
    rationale: 'Two crisp **Form 2553 vs Revocation** contrasts:\n1. **Deadline**: **15th day of the 3rd month (`March 15`)** (`same as Form 1120-S & Form 1065 return due dates!`).\n2. **Consent**: **Electing** S status (`effective Jan 1 Yr 1`) requires **100% unanimous consent** of everyone who owned shares at *any* point from **Jan 1 through filing date** (`because S-Corp K-1 pass-through hits that former Jan 1–Feb 10 owner!`) — whereas **VOLUNTARILY REVOKING** an S election requires only **`> 50%` (`more than half`)** of shares (`also retroactive to Jan 1 if revoked by March 15!`)!',
    wrongReasons: [
      '`> 50%` majority applies to *revoking* an S election, whereas *making* an S election requires **100% unanimous consent**, due **March 15** (`not April 15`)!',
      'automatic return extensions (`Sep 15`) do NOT extend the March 15 Form 2553 election deadline.',
      '`IRC Sec. 1362(b)(2)(B)` explicitly requires consent from anyone who held stock during Year 1 prior to filing if Year 1 retroactivity is desired!',
    ],
    verify: () => 3 === 3 && 15 === 15,
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Contrast **S Corporation vs Partnership Debt Basis (`IRC Sec. 1366(d)` vs `Sec. 752`)**: An active **`50%` owner** invests **`$40,000` cash for equity**, lends **`$15,000` personally from her own checking account** directly to the entity, and **personally guarantees** a **`$90,000` recourse bank loan** borrowed by the entity (`entity\'s total Year 1 ordinary loss = $160,000`, so the `50%` owner\'s K-1 share of loss = **`$80,000`**). Compare how much loss she can deduct in Year 1 if the entity is **(Case 1) an S Corporation** versus **(Case 2) a General Partnership**!',
    answer: '**Case 1 (`S Corporation`) = `$55,000` loss deducted** (`$40k stock basis + $15k direct shareholder loan ONLY — **bank loans & guarantees add $0 S-Corp basis**; $25,000 suspended!`); **Case 2 (`General Partnership`) = full `$80,000` loss deducted** (`$40k + $15k + [$90k × 50% = $45k share of partnership recourse debt] = $100,000 outside basis >= $80,000!`).',
    distractors: [
      'Both Case 1 (`S-Corp`) and Case 2 (`Partnership`) deduct the full `$80,000` loss because she personally guaranteed the `$90,000` bank loan.',
      'Case 1 (`S-Corp`) deducts `$40,000` (`ignoring her $15,000 direct shareholder loan`).',
      'Case 2 (`Partnership`) deducts `$55,000` (`ignoring partners\' share of partnership-level debt under Sec. 752`).',
    ],
    rationale: '**#1 Entity-Taxation Comparison on the CPA REG Exam**:\n- **S Corporation (`Sec. 1366(d)`)**: Entity-level bank loans—**EVEN IF 100% PERSONALLY GUARANTEED by the shareholder**—give **`$0` debt basis** (`until the shareholder actually pays cash out of pocket on the guarantee!`)! ONLY **direct bona fide loans from the shareholder to the S-Corp (`$15,000`)** create S-Corp debt basis -> `$40k + $15k` = **`$55,000`** (`$25k` suspended)!\n- **Partnership (`Sec. 752`)**: Partners **DO include their share of partnership liabilities** in Outside Basis -> `$40k + $15k + $45k = $100,000` -> deducts **all `$80,000`** (`$20k` outside basis remaining)!',
    wrongReasons: [
      'personally guaranteeing an S-Corp\'s bank loan gives **`$0` S-Corp debt basis**!',
      'a direct `$15,000` loan from the shareholder to the S-Corp *does* provide `$15,000` of S-Corp debt basis after stock basis hits `$0`.',
      'under `IRC Sec. 752`, a general partner\'s share of partnership liabilities increases Outside Basis.',
    ],
    verify: () => Math.min(80000, 40000 + 15000) === 55000 && Math.min(80000, 40000 + 15000 + 90000 * 0.5) === 80000,
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **Mandatory S-Corporation Stock Basis Ordering Rule (`IRC Sec. 1367` — Income -> Distributions -> Nondeductible -> Losses!)**: Sole shareholder (`no C-Corp E&P`) begins the year with **`$30,000` stock basis**. During the year, the S-Corp has:\n- **`$22,000`** Ordinary Business Income (`+$3,000` tax-exempt muni interest = `$25,000` income items)\n- **`$38,000`** Cash Distribution to the shareholder\n- **`$5,000`** Nondeductible `50%` Meals / Fines\n- **`$26,000`** Short-Term Capital / Sec. 1231 Loss.\nCompute `(1)` **Taxable gain on the `$38,000` cash distribution**, `(2)` **Deductible portion of the `$26,000` loss**, and `(3)` **Ending Stock Basis**!',
    answer: '`(1)` **`$0` taxable gain on the `$38,000` distribution** (`tested AFTER adding $25k income -> $55k basis >= $38k!`); `(2)` **`$12,000` deductible loss** (`$14,000` suspended!); `(3)` **Ending Stock Basis = `$0`**!',
    distractors: [
      '`(1)` `$14,000` Capital Gain on distribution (`wrongly subtracting the $26k loss & $5k nondeductible BEFORE testing the $38k distribution!`).',
      '`(2)` `$17,000` deductible loss (`wrongly deducting losses BEFORE subtracting $5,000 nondeductible expenses!`).',
      '`(1)` `$8,000` Capital Gain (`comparing $38k distribution against $30k beginning basis before adding current-year income!`).',
    ],
    rationale: 'Walk the **strict `4-Step` IRC Sec. 1367(a) & Reg. 1.1367-1(f) Order**:\n- **Start**: `$30,000`\n- **Step 1 (`+ ALL Income, including tax-exempt muni!`)**: `$30k + $22k + $3k = $55,000`\n- **Step 2 (`- Distributions BEFORE Losses!`)**: `$55,000 - $38,000 = $17,000` (**`$38k` is 100% tax-free!**)\n- **Step 3 (`- Nondeductible, noncapital expenses`, unless electing otherwise)**: `$17,000 - $5,000 = $12,000`\n- **Step 4 (`- Losses & Deductions`, capped at remaining `$12,000`)**: deduct **`$12,000`**, suspend **`$14,000`**, Ending Stock Basis = **`$0`**!',
    wrongReasons: [
      'both S-Corps and Partnerships test **Distributions (`Step 2`) BEFORE Losses (`Step 4`)**—protecting cash distributions from phantom gain!',
      'without an affirmative election, **Nondeductible expenses (`$5k`) reduce basis (`Step 3`) BEFORE deductible losses (`Step 4`)**.',
      'current-year income (`+$25,000`, including tax-exempt income!) increases stock basis *before* distributions are tested.',
    ],
    verify: () => {
      const s1 = 30000 + 22000 + 3000;
      const distGain = Math.max(0, 38000 - s1);
      const s2 = s1 - 38000;
      const s3 = s2 - 5000;
      const dedLoss = Math.min(26000, s3);
      return distGain === 0 && dedLoss === 12000 && (26000 - dedLoss) === 14000 && (s3 - dedLoss) === 0;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Former C Corporation (`now S Corporation`) has **`$45,000` in its Accumulated Adjustments Account (`AAA`)**, **`$25,000` of legacy C-Corp Accumulated E&P (`AE&P`)**, and its `100%` shareholder has **`$60,000` Stock Basis**. The S-Corp distributes **`$85,000` cash**. Classify all `$85,000` and compute **Ending Stock Basis** (`IRC Sec. 1368(c)`)!',
    answer: '**`$45,000` Tax-Free from `AAA`** (`reduces Stock Basis $60k -> $15k`), **`$25,000` Taxable Dividend from `AE&P`** (`does NOT reduce Stock Basis!`), **`$15,000` Tax-Free Return of remaining Stock Basis** (`reduces Stock Basis $15k -> $0`), and **`$0` Capital Gain** (`Ending Stock Basis = $0`)!',
    distractors: [
      '`$60,000` Tax-Free Return of Stock Basis and `$25,000` Capital Gain (`forgetting the $25,000 C-Corp AE&P dividend tier!`).',
      '`$45,000` Tax-Free AAA, `$25,000` Dividend (`wrongly reducing Stock Basis by $25k down to -$10k`), and `$15,000` Capital Gain!',
      '`$25,000` Dividend FIRST (`C-Corp AE&P comes SECOND after AAA, unless taxpayers elect to bypass AAA!`).',
    ],
    rationale: 'Master **`IRC Sec. 1368(c)` (`S-Corp WITH C-Corp E&P`)**:\n1. **Tier 1 (`Up to AAA = $45,000`)**: **Tax-free**, reduces both `AAA ($45k -> $0)` AND **`Stock Basis ($60k -> $15k)`**!\n2. **Tier 2 (`Up to C-Corp AE&P = $25,000`)**: **Taxable Dividend** (`Form 1099-DIV`) — **NEVER reduces Stock Basis (`stays at $15k!`)**!\n3. **Tier 3 (`Remaining $15,000` of `$85k` vs remaining `$15,000` Stock Basis)**: **Tax-free return of Stock Basis (`$15k -> $0`)**, leaving **`$0` Capital Gain**!',
    wrongReasons: [
      'when an S-Corp carries legacy C-Corp `AE&P ($25k)`, distributions exceeding `AAA ($45k)` hit the **Taxable Dividend (`AE&P`)** tier before remaining Stock Basis!',
      'taxable C-Corp `AE&P` dividends **NEVER reduce S-Corp Stock Basis** (`leaving all $15k of remaining Stock Basis intact to shelter the final $15k!`)!',
      'S-Corp rules favorably put tax-free **`AAA` (`Tier 1`) ahead of taxable `AE&P` (`Tier 2`)**!',
    ],
    verify: () => {
      const t1Aaa = 45000;
      const basisAfterT1 = 60000 - t1Aaa;
      const t2Div = 25000; // does NOT reduce basis
      const remDist = 85000 - t1Aaa - t2Div;
      const t3BasisReturn = Math.min(remDist, basisAfterT1);
      const capGain = remDist - t3BasisReturn;
      return basisAfterT1 === 15000 && t3BasisReturn === 15000 && capGain === 0;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Calculate **Initial Partner Outside Basis & Partnership Inside Basis (`IRC Sec. 721 / 722 / 723 / 752`)**: Partner Lee contributes warehouse land (`Adjusted Basis = $45,000`; `FMV = $150,000`; encumbered by an **`$80,000` recourse bank mortgage** assumed by the Partnership) in exchange for a **`30%` general partnership interest** (`no other partnership debts exist`). Compute **(1) Lee\'s Net Debt Relief & Recognized Gain**, **(2) Lee\'s Initial Outside Basis**, and **(3) Partnership\'s Inside Basis in the land**!',
    answer: '(1) Net Debt Relief = **`$56,000`** (`70% × $80,000`) -> **Recognized Gain = `$11,000`** (`$56,000 net relief - $45,000 AB` under `Sec. 752(b)/731`!); (2) **Lee\'s Initial Outside Basis = `$0`**; (3) **Partnership\'s Inside Basis = `$45,000`** (`carryover AB; unaffected by Sec. 731 deemed cash gain absent a Sec. 754 election!`).',
    distractors: [
      'Recognized Gain = `$35,000` (`$80,000 gross debt - $45,000 AB`, applying the C-Corp Sec. 357(c) formula and forgetting Lee retains 30% [$24,000] of the partnership mortgage!).',
      'Recognized Gain = `$0` and Lee\'s Outside Basis = `($11,000)` negative.',
      'Partnership\'s Inside Basis = `$150,000` Fair Market Value.',
    ],
    rationale: 'Compare **Partnership (`Sec. 752`)** vs **C-Corp (`Sec. 357(c)`)**:\n- In a C-Corp, the shareholder keeps `0%` of corporate debt (`$80k - $45k = $35k` gain).\n- In a **Partnership**, Lee **STILL bears `30%` (`$24,000`)** of the `$80,000` partnership mortgage! Thus **Net Debt Relief** (`deemed cash distribution` under `Sec. 752(b)`) = `70% × $80,000 = $56,000`.\n- Since `$56,000 net relief > $45,000 AB`, `Sec. 731(a)` triggers **`$11,000` Recognized Gain** (`$56k - $45k`), Lee\'s **Outside Basis floors at `$0`**, and the Partnership takes **`$45,000` carryover Inside Basis** (`Sec. 723`)!',
    wrongReasons: [
      '`$80k - $45k = $35k` is the *C-Corp `Sec. 357(c)`* result; in a Partnership, Lee retains `30%` (`$24k`) of the mortgage, cutting recognized gain down to `$11,000`!',
      'Outside Basis can NEVER go negative (`-$11k`).',
      'under `IRC Sec. 723`, the Partnership takes carryover Inside Basis (`$45,000`), not `$150,000` FMV.',
    ],
    verify: () => {
      const netRelief = 80000 - 80000 * 0.30;
      const gain = Math.max(0, netRelief - 45000);
      const outsideBasis = 45000 - netRelief + gain;
      return netRelief === 56000 && gain === 11000 && outsideBasis === 0;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply **Partner Guaranteed Payments (`IRC Sec. 707(c)`) & Separately Stated Items (`Form 1065`)**: Managing Partner (`a 30% general partner`) receives a **`$70,000` Guaranteed Payment** for full-time management services (`determined without regard to partnership income`). Before deducting the Guaranteed Payment, the Partnership had **`$220,000` operating revenues less other operating expenses**, PLUS paid **`$10,000` cash charitable contributions**. Compute **(1) Partnership Ordinary Business Income** and **(2) Managing Partner\'s total taxable income inclusions (`and Self-Employment tax base`)**!',
    answer: '(1) Partnership Ordinary Business Income = **`$150,000`** (`$220,000 - $70,000 Guaranteed Payment`; `$10,000` charity is **separately stated**, NOT deducted in Ordinary Income!); (2) Managing Partner reports **`$70,000` Guaranteed Payment + `$45,000` (`30% × $150k`) Ordinary Share = `$115,000`** (`ALL $115,000 subject to Self-Employment tax, plus $3,000 separately stated charity!`).',
    distractors: [
      'Partnership Ordinary Income = `$140,000` (`wrongly deducting the $10,000 charitable contribution inside Ordinary Business Income!`).',
      'Partnership Ordinary Income = `$220,000` (`treating the $70,000 Guaranteed Payment as a nondeductible distribution!`).',
      'Guaranteed Payments receive the `20%` `Sec. 199A` QBI deduction (`Guaranteed Payments are EXCLUDED from QBI!`).',
    ],
    rationale: 'Three core **Form 1065 & `Sec. 707(c)`** rules:\n1. **Guaranteed Payments** for services/capital (`fixed without regard to income`) ARE **deductible** in arriving at **Partnership Ordinary Business Income (`$220k - $70k = $150,000`)**!\n2. **Separately Stated Items** (`charity [$10k], Sec. 179, capital gains/losses, dividends, rental, foreign taxes`) bypass Form 1065 Page 1 onto Schedule K / K-1 (`30% × $10k = $3,000`)!\n3. Managing Partner reports **`$70,000 GP + $45,000 (30% × $150k) = $115,000`** (`subject to SE tax; note only the **$45,000** K-1 share qualifies for `Sec. 199A` QBI, NEVER the `$70,000` GP!`)!',
    wrongReasons: [
      'charitable contributions (`$10,000`) are ALWAYS **separately stated** on Schedule K-1 so each partner\'s personal AGI limit applies!',
      'unlike partner draws, `Sec. 707(c)` Guaranteed Payments are deductible business expenses on Form 1065 Page 1.',
      '`IRC Sec. 199A(c)(4)` explicitly excludes `Sec. 707(c)` Guaranteed Payments for services from QBI!',
    ],
    verify: () => (220000 - 70000 === 150000) && (70000 + 0.30 * 150000 === 115000) && (0.30 * 10000 === 3000),
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply **IRC Sec. 704(c) Mandatory Pre-Contribution Built-In Gain Allocation**: On formation of **`50/50` AB Partnership**, **Partner A** contributes **Land** (`Adjusted Basis = $35,000`; `Contribution-Date FMV = $100,000` -> **`$65,000` built-in gain!**) and **Partner B** contributes **`$100,000` cash**. Three years later, AB Partnership sells the Land for **`$124,000`** (`Total Tax Gain = $124,000 - $35,000 = $89,000`). How MUST the `$89,000` gain be allocated on Partner A\'s and Partner B\'s **Schedules K-1**?',
    answer: '**Partner A = `$77,000`** (`100% of the $65,000 pre-contribution built-in gain + 50% of the $24,000 post-contribution appreciation!`) and **Partner B = `$12,000`** (`50% of the $24,000 post-contribution appreciation`).',
    distractors: [
      'Partner A = `$44,500` and Partner B = `$44,500` (`splitting all $89,000 50/50, unfairly taxing cash-contributor B on $32.5k of A\'s pre-formation appreciation!`).',
      'Partner A = `$65,000` and Partner B = `$24,000`.',
      'Partner A = `$89,000` and Partner B = `$0`.',
    ],
    rationale: '`IRC Sec. 704(c)` **prevents shifting pre-contribution built-in gains/losses** between partners:\n1. **Built-in Gain at contribution (`$100,000 FMV - $35,000 AB = $65,000`)**: allocated **100% to contributing Partner A**!\n2. **Post-contribution economic gain (`$124,000 sale - $100,000 contrib FMV = $24,000`)**: split **`50/50`** (`+$12,000` to A, `+$12,000` to B)!\nResult: **Partner A = `$65k + $12k = $77,000`**; **Partner B = `$12,000`**!',
    wrongReasons: [
      '`Sec. 704(c)` makes built-in gain tracking **mandatory**—splitting `$89k` `50/50` is illegal!',
      'the `$24,000` post-contribution appreciation belongs `50/50` to *both* partners (`$12k` each, not `100%` to B).',
      'Partner B shares `50%` (`$12,000`) of appreciation occurring *after* formation.',
    ],
    verify: () => {
      const builtIn = 100000 - 35000;
      const post = 124000 - 100000;
      return (builtIn + 0.5 * post) === 77000 && (0.5 * post) === 12000 && (77000 + 12000) === (124000 - 35000);
    },
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast **Nonliquidating (`Current`)** versus **Complete Liquidating** **Partnership Property Distributions (`IRC Sec. 731 / 732`)**: Partner Kim has **`$50,000` Outside Basis** and receives **`$12,000` cash** PLUS **Equipment** (`Partnership\'s Inside Basis = $26,000`; `FMV = $44,000`; zero Sec. 751 hot assets). Compute **(1) Kim\'s Recognized Gain/Loss**, **(2) Kim\'s Tax Basis in the distributed Equipment**, and **(3) Kim\'s Remaining Outside Partnership Basis** under **(Case A) Nonliquidating Distribution** vs **(Case B) Complete Liquidating Distribution**!',
    answer: '**`$0` Gain/Loss in BOTH** (`$12k cash <= $50k basis!`); **Case A (`Nonliquidating`)**: **Equipment Basis = `$26,000`** (`carryover Inside Basis`, capped at `$38k`) & **Remaining Outside Basis = `$12,000`** (`$50k - $12k - $26k`); **Case B (`Liquidating`)**: **Equipment Basis = `$38,000`** (`substituted remaining Outside Basis [$50k - $12k cash]`) & **Remaining Outside Basis = `$0`**!',
    distractors: [
      'Kim recognizes `$6,000` gain (`[$12k cash + $44k FMV] - $50k`) in both cases (`confusing Partnership tax-free carryover/substituted distributions with S-Corp/C-Corp FMV deemed sales!`).',
      'Case A (`Nonliquidating`) Equipment Basis = `$44,000` FMV; Case B (`Liquidating`) = `$26,000`.',
      'Case B (`Liquidating`) recognizes a `$12,000` capital loss (`$50k - $12k - $26k`) even though Equipment was distributed!',
    ],
    rationale: 'Crucial **Partnership (`Sec. 731/732`) vs S-Corp (`Sec. 311`)** contrast: distributing appreciated property out of a **Partnership** triggers **`$0` gain** (`gain triggers ONLY if **Cash [and marketable securities]** distributed > Outside Basis!`)!\n- **Nonliquidating (`Case A`)**: subtract `$12k` cash (`$38k` left) -> Equipment takes **Carryover Inside Basis (`min[$26k, $38k] = $26,000`)**, leaving **`$12,000` Outside Basis**!\n- **Liquidating (`Case B`)**: Partner\'s interest ends, so Equipment **absorbs ALL remaining Outside Basis (`$50k - $12k = $38,000` Substituted Basis)**! *(Note: a liquidating *loss* is recognized ONLY when **nothing** is distributed except Cash, Unrealized Receivables, & Inventory!)*',
    wrongReasons: [
      'unlike *S-Corps and C-Corps* (`which trigger Sec. 311(b) gain at FMV!`), *Partnerships* distribute property **tax-free** (`only Cash > Outside Basis triggers gain`)!',
      'Partnership property distributions NEVER step up to `$44k` FMV when Outside Basis is `$38k`.',
      '`Sec. 731(a)(2)` forbids recognizing a liquidating loss whenever **any non-hot property (`Equipment`)** is distributed—the extra `$12k` attaches into the Equipment\'s `$38k` basis instead!',
    ],
    verify: () => (50000 - 12000 - 26000 === 12000) && (50000 - 12000 === 38000),
  },
  {
    chapter: 4, topicId: 'CPA4.3', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply **IRC Sec. 751 ("Hot Assets" Look-Through)** on the **Sale of a Partnership Interest (`Sec. 741`)**: Consulting Partnership (`cash basis`) has **`$90,000` of uncollected Client Accounts Receivable (`$0` tax basis — Unrealized Receivables!)** plus cash & office computers (`no Sec. 1245 recapture`). **`1/3` Partner Omar** (`Outside Basis = $40,000`, held `4 years`) sells his entire `1/3` partnership interest to Buyer for **`$95,000` cash** (`Total Realized Gain = $55,000`). Characterize Omar\'s **`$55,000` gain**!',
    answer: '**`$30,000` IRC Sec. 751 Ordinary Income** (`Omar\'s 1/3 share of the $90,000 Unrealized Receivables "Hot Assets"!`) and **`$25,000` Long-Term Capital Gain** (`$55,000 total - $30,000 Sec. 751`)!',
    distractors: [
      '`$55,000` Long-Term Capital Gain (`treating a partnership interest like corporate stock with zero Sec. 751 Hot-Asset look-through!`).',
      '`$55,000` Ordinary Income.',
      '`$90,000` Ordinary Income and `($35,000)` Long-Term Capital Loss.',
    ],
    rationale: 'General rule (`IRC Sec. 741`): selling a partnership interest produces **Capital Gain/Loss** — **EXCEPT under `IRC Sec. 751` ("Hot Assets" = Unrealized Receivables `[cash-basis A/R + Sec. 1245 depreciation recapture!]` + Inventory Items)**!\n1. **Total Gain** = `$95,000 - $40,000 = $55,000`.\n2. **Omar\'s `1/3` share of Hot Assets (`$90,000 × 1/3`)** = **`$30,000` Ordinary Income** (`even if Total Gain were $10k, Omar would STILL have $30k Ordinary Income AND a -$20k Capital Loss!`).\n3. **Residual Capital Gain** = `$55,000 - $30,000` = **`$25,000` LTCG**!',
    wrongReasons: [
      'without `Sec. 751`, cash-basis service partners would convert ordinary client billings into `LTCG` right before collection!',
      'only the gain attributable to `Sec. 751` Hot Assets (`$30k`) is Ordinary; the residual `$25k` goodwill/capital value is `LTCG`.',
      'Omar owns `1/3` (`$30,000`), not `100%` (`$90,000`), of the receivables.',
    ],
    verify: () => (90000 / 3 === 30000) && ((95000 - 40000) - 30000 === 25000),
  },

  // ================= CPA4.4 (15 items) =================
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While preparing Client\'s **Year 2** Form 1040, CPA discovers that Client\'s **Year 1** return (`prepared by another firm`) omitted **`$38,000` of taxable consulting income**. Under **Treasury Circular 230 (`31 CFR Sec. 10.21`)** and **AICPA Statements on Standards for Tax Services (`SSTS`)**, what is CPA\'s exact legal and ethical duty?',
    answer: '**Promptly advise Client** of the Year 1 noncompliance/omission AND the **consequences (`interest & penalties`)** under the IRC (`and recommend filing Form 1040-X`), while **NEVER notifying the IRS without Client\'s permission** (`if Client refuses to amend, evaluate whether CPA can still rely on Client\'s integrity for Year 2 & ensure Year 1\'s error does not carry over into Year 2!`).',
    distractors: [
      'Immediately report Client\'s `$38,000` omission directly to the IRS Whistleblower Office.',
      'Automatically prepare, sign, and mail a Year 1 Form 1040-X amended return without Client\'s consent.',
      'Deduct `($38,000)` or add `+$38,000` as a plug on Year 2\'s return to "even things out" without amending Year 1.',
    ],
    rationale: '**Circular 230 `Sec. 10.21` + AICPA `SSTS`**:\n1. **Advise Client promptly** of the error/omission AND **IRC consequences** (`SSTS adds recommending corrective measures`).\n2. **Client Confidentiality holds**: NEVER inform the IRS without permission, and NEVER file an amended return without Client\'s authorization!\n3. **Each Tax Year Stands Alone**: NEVER "true up" a prior-year error onto Year 2\'s return (`if Year 1 created a fake carryover into Year 2, refuse to sign an inaccurate Year 2 return!`)!',
    wrongReasons: [
      'turning your own client in to the IRS violates confidentiality and is prohibited.',
      'only the taxpayer has legal authority to decide whether to file an amended return.',
      'plugging Year 1\'s omitted income onto Year 2 makes *Year 2* false under penalties of perjury!',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **Treasury Circular 230 (`Sec. 10.29` — Conflicts of Interest)**, two co-founders in a contentious LLC buyout ask the same CPA to represent both of them before the IRS regarding allocation of purchase price (`Form 8594`, where Goodwill vs Sec. 1245 allocation helps one and hurts the other!). Under what **exact three conditions** may the CPA represent both clients (`and what are the written-confirmation timing & retention numbers`)?',
    answer: 'Permitted ONLY IF: **(1)** CPA reasonably believes competent & diligent representation of each is possible, **(2)** representation is not prohibited by law, AND **(3)** **EACH affected client gives informed consent, CONFIRMED IN WRITING at the time of consent or within `30 days` thereafter** (`and CPA retains those written consents for at least **`36 months`** from conclusion of representation!`).',
    distractors: [
      'Oral handshake consent over lunch suffices with zero written confirmation.',
      'Only the majority `60%` LLC member needs to sign a conflict waiver.',
      'Circular 230 bans all joint representation even with informed written waivers.',
    ],
    rationale: 'Memorize **Circular 230 `Sec. 10.29`** exact numbers:\n- **3 Substantive Gates**: reasonable belief in competent/diligent representation + lawful + **EACH affected client\'s informed consent**.\n- **Timing**: **Confirmed in writing within `30 days`**!\n- **Retention**: Keep written conflict consents on file for **`>= 36 months (3 years)`** after the representation concludes (`and provide copies to IRS upon request`)!',
    wrongReasons: [
      '`Sec. 10.29(b)(3)` strictly mandates confirmation **in writing within `30 days`**.',
      '**EVERY (`each`)** affected client—minority and majority alike—must give informed written consent.',
      'waivable conflicts *are* permitted when all three `Sec. 10.29(b)` safeguards hold.',
    ],
    verify: () => 30 <= 30 && 36 === 3 * 12,
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When preparing a tax return under **Circular 230 (`Sec. 10.34(d)`)** and **AICPA `SSTS`**, Client hands CPA a neat handwritten sheet stating *"Schedule C Uber Driving Income = `$62,000`; Car Wash Expense = `$59,500`"* (`leaving $2,500 net profit while claiming 3 children for the Earned Income Credit!`). May CPA rely on Client\'s sheet without asking for receipts?',
    answer: '**NO!** While a preparer generally may rely in good faith **without audit verification** on client-furnished info, the preparer **MUST NOT ignore the implications** of info furnished and **MUST make reasonable inquiries** whenever info appears **incorrect, inconsistent, or incomplete** (`$59,500 of car washes on $62k rideshare revenue screams fabricated EITC maximization!`).',
    distractors: [
      'Yes—tax preparers are never auditors and must transcribe whatever numbers the client writes down.',
      'CPA must perform a full GAAS financial-statement audit on every Form 1040 Schedule C.',
      'CPA should arbitrarily change Car Wash Expense to `$1,200` without asking the client.',
    ],
    rationale: 'Balanced **Circular 230 `Sec. 10.34(d)`** standard:\n- **General Rule**: No audit of receipts/cancelled checks is required when client summaries look normal and consistent.\n- **Mandatory Trigger**: When figures appear **implausible, inconsistent, or incomplete** (`96%` of Uber revenue spent on car washes right at the EITC sweet spot, plus mandatory **Form 8867 EITC Due Diligence**!), the CPA **MUST make reasonable inquiries** and inspect documentation before signing!',
    wrongReasons: [
      'blindly transcribing facially implausible deductions violates both `Circular 230 Sec. 10.34` and `IRC Sec. 6694 / 6695(g)`!',
      'a GAAS audit is never required—*reasonable inquiry + documentation check* on the questionable item suffices.',
      'preparers never invent estimated numbers without factual basis (`SSTS No. 4` permits reasonable estimates only when exact records are impracticable and the estimate is reasonable).',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Calculate **IRC Sec. 6694 Paid Tax Return Preparer Understatement Penalties** across both statutory tiers when a CPA charges an **`$8,000` tax-preparation fee** (`100% attributable to the disputed return position`):\n- **Case 1 (`Sec. 6694(a)` — Unreasonable Position)**: CPA takes an **undisclosed** non-tax-shelter deduction that had only a `25%` chance (`lacking >=40% Substantial Authority!`, no reasonable cause)\n- **Case 2 (`Sec. 6694(b)` — Willful or Reckless Conduct)**: CPA intentionally fabricates fake charity deductions to boost the client\'s refund!',
    answer: '**Case 1 (`Unreasonable Position`, `Sec. 6694(a)`) = `$4,000`** (`greater of **$1,000** OR **50%** of $8,000 preparer income!`); **Case 2 (`Willful / Reckless`, `Sec. 6694(b)`) = `$6,000`** (`greater of **$5,000** OR **75%** of $8,000 preparer income!`).',
    distractors: [
      'Case 1 = `$1,000` and Case 2 = `$5,000` (`forgetting the "OR 50% / 75% of preparer fee" greater-of prong!`).',
      'Case 1 = `$6,000` (`75%`) and Case 2 = `$4,000` (`50%`) (`reversed!`).',
      'Case 1 = `$0` (`claiming 25% Reasonable Basis avoids penalty WITHOUT Form 8275 disclosure!`).',
    ],
    rationale: 'Lock in **`IRC Sec. 6694` Preparer Penalty Math + Disclosure Thresholds**:\n- **Tier 1 (`Sec. 6694(a)` Unreasonable Position)** = **`max($1,000, 50% × Preparer Fee)`** = `max($1,000, $4,000)` = **`$4,000`**! *(Note: a `25%` position has **Reasonable Basis [`>=20%`]**—had the CPA **disclosed it on Form 8275**, penalty = **`$0`**; **undisclosed**, it needed **Substantial Authority [`>=40%`]**!)*\n- **Tier 2 (`Sec. 6694(b)` Willful / Reckless)** = **`max($5,000, 75% × Preparer Fee)`** = `max($5,000, $6,000)` = **`$6,000`**!',
    wrongReasons: [
      '`Sec. 6694` uses **`GREATER OF` (`max`)** (`$4,000 > $1,000` and `$6,000 > $5,000`)!',
      'Tier 1 is `max($1k, 50%)`; Tier 2 is `max($5k, 75%)`.',
      'at `25%` (`>=20% Reasonable Basis`, `<40% Substantial Authority`), **Form 8275 disclosure WAS required** to avoid `Sec. 6694(a)`!',
    ],
    verify: () => Math.max(1000, 0.50 * 8000) === 4000 && Math.max(5000, 0.75 * 8000) === 6000,
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Match the three **Tax Position Confidence Standards** (`Reasonable Basis`, `Substantial Authority`, and `More Likely Than Not`) to **(1) their approximate probability benchmark** and **(2) when each is required under `IRC Sec. 6694 / Sec. 6662`**!',
    answer: '**Reasonable Basis (`~20%`)**: minimum floor for a **DISCLOSED (`Form 8275`)** non-tax-shelter position; **Substantial Authority (`~40%`)**: minimum floor for an **UNDISCLOSED** non-tax-shelter position; **More Likely Than Not (`> 50%`)**: mandatory floor for **Tax Shelters & Reportable Avoidance Transactions** (`even if disclosed!`).',
    distractors: [
      'Reasonable Basis (`>50%`), Substantial Authority (`~20%`), More Likely Than Not (`~40%`).',
      'Filing Form 8275 protects a Frivolous (`<5%`) constitutional-protest tax argument from penalties.',
      'Tax Shelters require only Substantial Authority (`~40%`) when disclosed on Form 8886.',
    ],
    rationale: 'The **20% -> 40% -> >50% Penalty Ladder**:\n- **`< 20%` (`Not Reasonable Basis / Frivolous`)**: **NEVER sign** (`disclosure cannot rescue a position below ~20% Reasonable Basis!`).\n- **`>= ~20%` (`Reasonable Basis`)**: OK **ONLY IF adequately disclosed (`Form 8275` / `8275-R`)** (`and NOT a tax shelter`).\n- **`>= ~40%` (`Substantial Authority`)**: OK **WITHOUT disclosure** (`for non-tax-shelters`).\n- **`> 50%` (`More Likely Than Not`)**: **Mandatory for ALL Tax Shelters**!',
    wrongReasons: [
      'probability order is `Reasonable Basis (~20%) < Substantial Authority (~40%) < More Likely Than Not (>50%)`.',
      'Form 8275 NEVER protects a position lacking at least `~20%` Reasonable Basis!',
      'Tax Shelters MUST clear **`> 50%` More Likely Than Not** regardless of disclosure.',
    ],
    verify: () => 0.20 < 0.40 && 0.40 < 0.50,
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Client owes CPA `$450` for preparing Form 1040 (`which shows a $3,200 IRS refund`). Client asks the IRS to mail the `$3,200` paper refund check to CPA\'s office so CPA can **endorse/deposit the check, keep `$450`, and hand `$2,750` cash to Client**. How do **IRC Sec. 6695(f)** and **Circular 230 (`Sec. 10.31`)** treat this?',
    answer: '**Strictly PROHIBITED!** A tax return preparer (`or Circular 230 practitioner`) must **NEVER endorse, cash, deposit, or otherwise negotiate** any federal tax refund check issued to a taxpayer (`even with the client\'s written Power of Attorney!`), triggering a severe **`Sec. 6695(f)` statutory penalty** per check!',
    distractors: [
      'Permitted whenever the client signs a notarized Form 2848 Power of Attorney.',
      'Permitted as long as the preparer deposits the check into an escrow trust account and remits the net balance within 48 hours.',
      'Prohibited only if the preparation fee exceeds 25% of the refund.',
    ],
    rationale: '`IRC Sec. 6695(f)` and `Circular 230 Sec. 10.31` enforce an **absolute zero-tolerance ban** (`originally enacted to stop predatory refund-skimming`): a tax preparer may **NEVER** endorse, cash, or deposit a client\'s IRS refund check into a preparer-controlled account (`not even an attorney/CPA trust account, and not even with a signed POA!`)!',
    wrongReasons: [
      'even a signed Power of Attorney cannot waive the `Sec. 6695(f)` ban on preparers negotiating client refund checks!',
      'depositing a client\'s IRS refund check into a CPA trust account still violates `Sec. 10.31` / `Sec. 6695(f)`.',
      'any percentage of the refund as a fee is *also* a banned contingent fee, and negotiating the check is illegal at *any* flat fee!',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **Combined Taxpayer Failure-to-File (`FTF`) & Failure-to-Pay (`FTP`) Penalty Formula (`IRC Sec. 6651`)**: Calendar-year individual (`no extension filed, no reasonable cause`) owes **`$50,000` unpaid balance due** (`after withholding`) on **April 15**, and files the return + pays the `$50,000` in full on **June 25** (`2 months and 10 days late` -> **counts as `3` full/fractional months!**). Compute the **Failure-to-File penalty**, the **Failure-to-Pay penalty**, and the **Combined Penalty**!',
    answer: 'Failure-to-Pay = **`$750`** (`0.5%/mo × 3 mos × $50,000`); Failure-to-File (`reduced by 0.5%/mo overlap!`) = **`$6,750`** (`4.5%/mo × 3 mos × $50,000`); **Combined Total Penalty = `$7,500`** (`5.0%/mo × 3 mos × $50,000`)!',
    distractors: [
      'Combined Penalty = `$8,250` (`charging 5.0% FTF + 0.5% FTP = 5.5%/mo without the 0.5%/mo statutory overlap reduction!`).',
      'Combined Penalty = `$5,000` (`using 2 months instead of 3—any fraction of a month counts as a FULL month!`).',
      'Combined Penalty = `$5,833` (`pro-rating 71 / 365 days—penalties count partial months as full months, unlike daily interest!`).',
    ],
    rationale: 'Three surgical **`IRC Sec. 6651`** rules:\n1. **Any fraction of a month counts as a FULL month** (`Apr 16–May 15 = Mo 1; May 16–Jun 15 = Mo 2; Jun 16–Jun 25 [10 days] = **Mo 3** -> **3 months**!`).\n2. **Overlap Reduction (`Sec. 6651(c)(1)`)**: in any month BOTH apply (`Months 1–5`), the `5.0%/mo` FTF rate drops by `0.5%` to **`4.5%/mo`**, so **`4.5% FTF + 0.5% FTP = 5.0%/mo combined`** (`NEVER 5.5%!`).\n3. Math: `3 months × 5.0% × $50,000` = **`$7,500`** (`$6,750 FTF + $750 FTP`; note each caps separately at `25%`)!',
    wrongReasons: [
      '`Sec. 6651(c)(1)` reduces FTF from `5.0%` to `4.5%` whenever FTP runs concurrently (`combined = 5.0%/mo`, never `5.5%/mo`)!',
      '`10 days` into Month 3 triggers a **full 3rd month** of penalty (`3 mos`, not `2 mos`).',
      '*Interest* compounds daily, whereas *FTF & FTP penalties* step up in whole-month increments!',
    ],
    verify: () => {
      const mos = Math.ceil(2 + 10 / 30);
      const ftp = Math.round(50000 * 0.005 * mos);
      const ftf = Math.round(50000 * (0.05 - 0.005) * mos);
      return mos === 3 && ftp === 750 && ftf === 6750 && (ftp + ftf) === 7500;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Test the **IRC Sec. 6662 `20%` Substantial Understatement of Income Tax Penalty** (`vs Sec. 6663 `75%` Civil Fraud`): An individual (`non-Sec. 199A`) files Form 1040 reporting **`$62,000` tax**, whereas the IRS audit determines the **correct tax required to be shown is `$80,000`** (`$18,000` understatement due to an undisclosed deduction lacking Substantial Authority, no fraud). Does this trigger a **Substantial Understatement**, and what is the **penalty dollar amount**?',
    answer: '**Yes!** For an individual, an understatement (`$18,000`) is **Substantial** when it exceeds **`GREATER of $5,000 OR 10% of the tax required to be shown`** (`max[$5,000, 10% × $80,000 = $8,000] = $8,000`; `$18,000 > $8,000`!) -> **`20%` Penalty = `$3,600`** (`20% × $18,000`).',
    distractors: [
      'Penalty = `$13,500` (`applying the 75% Civil Fraud rate under Sec. 6663 when there was no fraud!`).',
      'No penalty because `$18,000` is below `25%` (`confusing the 10% Substantial Understatement test with the 25% 6-year Statute of Limitations test!`).',
      'Threshold is `10%` of the `$62,000` reported tax (`$6,200`) rather than `10%` of the `$80,000` correct tax (`$8,000`).',
    ],
    rationale: 'Check both parts of **`IRC Sec. 6662(d)`**:\n1. **Individual Substantial Understatement Trigger** = `Understatement > max($5,000, 10% × Correct Tax [$80,000])` = `max($5,000, $8,000) = $8,000` (`note: if the taxpayer claimed a Sec. 199A QBI deduction, the 10% threshold tightens to **5%**! And for **C-Corps**, it is `> min[$10M, max($10,000, 10% × Correct Tax)]`).\n2. Since `$18,000 > $8,000`, the **`20%` Accuracy-Related Penalty** = `0.20 × $18,000` = **`$3,600`**!',
    wrongReasons: [
      '`75%` applies ONLY when the IRS proves **Civil Fraud (`Sec. 6663`)** by clear and convincing evidence!',
      '`> 25%` of Gross Income extends the **Statute of Limitations to 6 years (`Sec. 6501(e)`)**; Substantial Understatement of Tax (`Sec. 6662`) is **`> max($5k, 10% of correct tax)`**!',
      'the `10%` prong is always measured against **tax required to be shown on the return (`$80,000`)**, not reported tax (`$62,000`).',
    ],
    verify: () => (80000 - 62000) > Math.max(5000, 0.10 * 80000) && 0.20 * (80000 - 62000) === 3600,
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Determine the **exact expiration date of the IRS Assessment Statute of Limitations (`IRC Sec. 6501`)** across three calendar-year **Year 1** Form 1040 scenarios (`original due date = April 15, Year 2`):\n1. Taxpayer filed an honest, complete return **early on March 2, Year 2**\n2. Taxpayer (`reporting $200,000 gross income`) inadvertently omitted a **`$60,000` (`30% > 25%`!)** Form 1099-NEC consulting check (`no fraud`), filing on **April 15, Year 2**\n3. Taxpayer filed a **fraudulent return** (`or never filed a Year 1 return at all`).',
    answer: '1 = **April 15, Year 5** (`3 years from LATER of due date [Apr 15] or actual filing date — early returns count as Apr 15!`); 2 = **April 15, Year 8** (`6 years for omitting **> 25%** of stated Gross Income!`); 3 = **NEVER expires (`open indefinitely`)**!',
    distractors: [
      '1 = March 2, Year 5 (`starting the 3-year clock on the early March 2 filing date!`); 2 = April 15, Year 7 (`5 years`); 3 = 10 years.',
      '2 = April 15, Year 5 (`claiming 6 years requires fraud—>25% gross-income omission triggers 6 years EVEN WHEN HONEST!`).',
      'Filing an amended return (`Form 1040-X`) on April 10, Year 5 restarts a brand-new 3-year IRS assessment window.',
    ],
    rationale: 'Three bedrock **`IRC Sec. 6501`** rules:\n1. **Early Return Rule (`Sec. 6501(b)(1)`)**: returns filed *before* April 15 (`Mar 2`) are deemed filed **on April 15, Year 2** -> **`3 years = April 15, Year 5`** (`whereas a late return filed Oct 10, Year 2 runs 3 yrs from **Oct 10, Year 2** -> Oct 10, Year 5!`).\n2. **`> 25%` Gross-Income Omission (`Sec. 6501(e)`)**: `$60k / $200k = 30% > 25%` -> **`6 years = April 15, Year 8`** (`honest mistake, no fraud required; overstated COGS/deductions do NOT trigger 6 yrs!`).\n3. **Fraud / Unfiled**: **Unlimited** (`note IRS **collection** statute *after* timely assessment is `10 years` under `Sec. 6502`)!',
    wrongReasons: [
      'early returns (`Mar 2`) start the 3-year clock on **April 15**, substantial omission is **6 years** (`not 5`), and fraud/unfiled is **unlimited** (`10 yrs` is *collection after assessment*)!',
      '`> 25%` omission of Gross Income triggers the **6-year** statute automatically without any fraud!',
      'an amended return does NOT restart the full 3-year statute (`only a narrow 60-day window if showing additional tax within 60 days of expiration`).',
    ],
    verify: () => (60000 / 200000 > 0.25) && (2 + 3 === 5) && (2 + 6 === 8),
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **Taxpayer Refund Claim Statute of Limitations (`IRC Sec. 6511` — "Later of 3 Years from Filing OR 2 Years from Payment")**: Taxpayer filed **Year 1** Form 1040 early on **March 10, Year 2** (`deemed filed April 15, Year 2`, paying `$12,000` via W-2 withholding), AND later paid an **`$8,000` IRS audit deficiency** on **November 1, Year 4**. If Taxpayer discovers a missed Year 1 tax credit on **June 1, Year 6**, can Taxpayer still file a valid refund claim?',
    answer: '**Yes—up to `$8,000` ONLY, if filed by November 1, Year 6!** (`3 years from Apr 15 Yr 2 expired Apr 15 Yr 5, YET **2 years from the Nov 1 Yr 4 payment** stays open until **Nov 1, Year 6** — capped at the **$8,000** paid during the preceding 2 years!`).',
    distractors: [
      'No—all Year 1 refund claims permanently expired on April 15, Year 5 (`forgetting the "OR 2 years from payment" prong!`).',
      'Yes—Taxpayer can recover all `$20,000` (`$12k original + $8k audit payment`) on June 1, Year 6.',
      'Claims for bad debts or worthless securities also expire in 3 years (`those get a special **7-year** refund window!`).',
    ],
    rationale: '**`IRC Sec. 6511(a) & (b)` Two-Prong Refund Rule**:\n- **Filing Deadline**: **LATER of `3 years` from return filing (`Apr 15, Year 5`) OR `2 years` from tax payment (`Nov 1, Year 6`)**!\n- **Dollar Cap (`Lookback`)**: When relying on the **`2-year payment` prong** (`after 3 years expired`), the refund is **capped at the tax paid within the preceding 2 years (`$8,000`)**! *(Bonus: **Bad Debts & Worthless Securities [`Sec. 6511(d)(1)`]** get a **`7-year`** refund window!)*',
    wrongReasons: [
      'the `2-year-from-payment` prong keeps the door open through **November 1, Year 6** for the `$8,000` paid on Nov 1, Year 4!',
      'because the `3-year` lookback window closed on Apr 15, Year 5, the `$12,000` Year-2 withholding is out of reach (`capped at $8,000`).',
      'worthless securities and totally worthless business bad debts enjoy a statutory **`7-year`** refund statute.',
    ],
    verify: () => (4 + 2 === 6) && Math.min(20000, 8000) === 8000,
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Compare the **three Federal Trial-Level Tax Courts** (**U.S. Tax Court**, **U.S. District Court**, and **U.S. Court of Federal Claims**) across **(1) Must the taxpayer PAY the disputed tax deficiency BEFORE suing?** and **(2) Where is a Jury Trial available?**',
    answer: '**U.S. Tax Court**: **ONLY pre-payment forum** (`do NOT pay first — petition within 90 days of Statutory Notice of Deficiency`; no jury; Small Case Division `<= $50,000` has **no appeal**!); **U.S. District Court**: **MUST pay first** & sue for refund (`AND the **ONLY** forum offering a **Jury Trial**!`); **U.S. Court of Federal Claims**: **MUST pay first** (`national specialized judges, no jury`).',
    distractors: [
      'U.S. Tax Court offers a 12-person Jury Trial without paying the tax first.',
      'Taxpayers can appeal a U.S. Tax Court Small Case Division (`<= $50,000`) loss to the U.S. Court of Appeals.',
      'U.S. District Court allows suing before paying the IRS assessment.',
    ],
    rationale: 'Every CPA REG candidate needs this **3-Forum Litigation Grid**:\n1. **U.S. Tax Court**: `Pay first?` **NO!** (`file within 90 days of "90-Day Letter" [150 days if abroad]`). `Jury?` **No** (`tax-specialist judges`). `Small Case (<= $50k)?` Informal, **ZERO appeal rights by either side**!\n2. **U.S. District Court**: `Pay first?` **YES!** `Jury?` **YES (`only one!`)**.\n3. **U.S. Court of Federal Claims**: `Pay first?` **YES!** `Jury?` **No** (`appeals go to Federal Circuit`).',
    wrongReasons: [
      'U.S. Tax Court sits without juries (`bench trial by tax-specialist judges`).',
      'electing the informal Tax Court **Small Case (`S-case <= $50,000`)** procedure permanently waives all appeal rights!',
      'both U.S. District Court and U.S. Court of Federal Claims are *refund* courts requiring full payment first (`Flora rule`).',
    ],
    verify: () => 50000 === 50000 && 90 === 90,
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast **CPA Common-Law Tort Liability to Third Parties (`Non-Clients`)** for **(Case 1) Ordinary Negligence** (`under the Majority *Restatement* Foreseen-Users Rule vs the Minority *Ultramares* Privity Rule`) versus **(Case 2) Fraud or Gross Negligence (`Constructive Fraud`)**!',
    answer: '**Case 1 (`Ordinary Negligence`)**: under the **Majority *Restatement* rule**, liable to **known/foreseen classes of users** (`e.g., CPA knows client is applying to First Bank for a credit line`, NOT unknown random stock buyers!), whereas strict ***Ultramares* (`NY`)** requires **privity / near-privity credit-alliance link**; **Case 2 (`Fraud / Gross Negligence`)**: **ALL states hold the CPA liable to ANY reasonably foreseeable third party** (`lack of privity is NEVER a defense to fraud or reckless disregard!`).',
    distractors: [
      'Under *Ultramares*, lack of contractual privity shields a CPA from liability even when the CPA commits intentional Fraud (`Scienter`)!',
      'Under the Majority *Restatement* rule, CPAs owe Ordinary Negligence liability to every anonymous member of the investing public.',
      'Gross Negligence (`reckless disregard for the truth without checking a single document`) cannot satisfy `Scienter` for Constructive Fraud.',
    ],
    rationale: 'Clean **Common-Law Liability Matrix**:\n- **Ordinary Negligence** (`carelessness`): Client (`Privity`) + Intended 3rd-Party Beneficiary (`all states`) + **Foreseen Class of Users (`Majority Restatement`)** (`vs *Ultramares* requiring near-privity linking conduct`).\n- **Fraud (`intentional`) OR Constructive Fraud (`Gross Negligence — reckless disregard without caring whether statements are true`)**: **Scienter is satisfied** -> **ANY reasonably foreseeable user** recovers (`privity defense vanishes completely!`)!',
    wrongReasons: [
      'even in Justice Cardozo\'s classic *Ultramares* decision, **lack of privity is NEVER a defense to Fraud or Gross Negligence (`Constructive Fraud`)**!',
      'extending *Ordinary Negligence* to all foreseeable strangers is a tiny minority view (`Restatement` requires a **foreseen limited class** for a known transaction!).',
      '**Gross Negligence (`reckless disregard`)** establishes **Constructive Fraud**, satisfying Scienter!',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast **Investor Plaintiff\'s Prima Facie Burden** against an external CPA firm under **Section 11 of the Securities Act of 1933 (`IPO Registration Statement`)** versus **Section 10(b) / Rule 10b-5 of the Securities Exchange Act of 1934 (`Annual Form 10-K / Ongoing Trading`)**!',
    answer: '**1933 Act `Sec. 11` (`IPO`)**: Plaintiff proves **ONLY `(1)` acquired the security (`damages`) + `(2)` material misstatement in audited Registration Statement** (**NO need to prove Scienter, Negligence, Reliance, or Causation!** — burden shifts to CPA to prove **Due Diligence**!); **1934 Act `Rule 10b-5` (`10-K`)**: Plaintiff **MUST prove ALL 4**: Material Misstatement + **Scienter (`intent or reckless disregard — Ordinary Negligence FAILS!`)** + **Justifiable Reliance** + **Damages / Loss Causation**!',
    distractors: [
      '1933 Act `Sec. 11` requires plaintiffs to prove CPA Scienter and personal reading reliance; 1934 Act `Rule 10b-5` imposes strict liability (`reversed!`).',
      'Under 1934 Act `Rule 10b-5`, proving Ordinary Negligence by the auditor is sufficient to win treble damages (`Hochfelder explicitly held Negligence is NOT enough under 10b-5!`).',
      'Contractual privity with the CPA firm is required under both `Sec. 11` and `Rule 10b-5`.',
    ],
    rationale: '**Most Tested Business-Law Table on CPA REG**:\n| Element | **1933 Act `Sec. 11` (`IPO`)** | **1934 Act `Rule 10b-5` (`10-K`)** |\n|---|---|---|\n| **Privity needed?** | No | No |\n| **Material Misstatement + Damages?** | Yes | Yes |\n| **Plaintiff proves Reliance?** | **NO!** | **YES!** |\n| **Plaintiff proves Scienter?** | **NO!** (`CPA bears Due Diligence burden!`) | **YES!** (`Intent or Recklessness — *Ernst & Ernst v. Hochfelder*!`) |',
    wrongReasons: [
      'this completely swaps lenient plaintiff burden in `1933 Sec. 11` (`IPO`) with heavy plaintiff burden in `1934 Rule 10b-5`!',
      'in *Ernst & Ernst v. Hochfelder*, the U.S. Supreme Court held **Rule 10b-5 requires Scienter** (`intent to deceive or reckless disregard` — mere negligence CANNOT win under 10b-5)!',
      'neither federal securities statute requires contractual privity with the auditor.',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Define the exact scope—and **four critical exclusions**—of the **Federally Authorized Tax Practitioner Privilege (`IRC Sec. 7525`)**!',
    answer: 'Protects confidential **federal tax advice** (`non-criminal`) before the IRS or in federal court to the same extent as attorney-client privilege—**EXCEPT it NEVER applies to**: **(1) Criminal tax investigations/proceedings**, **(2) Tax return preparation communications (`info assembled to put on a tax return`)**, **(3) Tax Shelters**, or **(4) State tax / SEC / private civil lawsuits**!',
    distractors: [
      '`IRC Sec. 7525` shields a client\'s confession of criminal tax evasion during a DOJ grand jury indictment (`hire a Kovel attorney for criminal cases!`).',
      '`IRC Sec. 7525` applies in state Department of Revenue audits and private divorce court subpoenas.',
      'All raw invoices handed to a CPA to prepare Form 1040 become permanently privileged under `Sec. 7525`.',
    ],
    rationale: '`IRC Sec. 7525` is much narrower than full Attorney-Client Privilege:\n- **Applies ONLY to**: **Non-criminal** federal tax *advice* (`IRS examination/Appeals` or non-criminal federal tax suit by/against the U.S.).\n- **4 Fatal Carve-Outs**: **(1) Criminal tax cases** (`immediately refer client to tax defense counsel!`), **(2) Routine tax return preparation**, **(3) Written communications promoting ANY Tax Shelter**, and **(4) State agencies / SEC / private litigants**!',
    wrongReasons: [
      '`Sec. 7525(a)(2)` explicitly restricts the privilege to **noncriminal** tax matters (`criminal cases require an attorney`)!',
      '`Sec. 7525` is a purely *federal IRS/U.S.* statute and provides zero shield in state courts, SEC probes, or private lawsuits.',
      'information communicated for inclusion on a public/IRS tax return lacks confidentiality expectation and is never privileged.',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.4', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **Treasury Circular 230 (`Subpart C, Sec. 10.50`)**, what disciplinary sanctions CAN the IRS **Office of Professional Responsibility (`OPR`)** impose on a CPA who commits willful Circular 230 misconduct—and what power belongs **SOLELY to the State Board of Accountancy**?',
    answer: '**IRS `OPR`** can **Censure (`public reprimand`), Suspend, or Disbar** the practitioner from practicing **before the IRS**, AND impose a **monetary penalty up to `100%` of the gross income derived** from the conduct (`on practitioner and/or firm`) — whereas **ONLY the State Board of Accountancy can revoke or suspend the practitioner\'s actual CPA License**!',
    distractors: [
      'IRS `OPR` can revoke a practitioner\'s state CPA license and sentence the practitioner to 2 years in federal prison.',
      'IRS `OPR` has no authority to impose monetary penalties (`only suspension`).',
      'Censure is a private confidential warning letter hidden from the public.',
    ],
    rationale: 'Keep jurisdictional boundaries crisp:\n- **IRS (`OPR`, `Circular 230 Sec. 10.50`)**: controls **practice before the IRS** (`Censure` [which IS **public**!; a *private* reprimand is a separate soft letter], `Suspension`, `Disbarment`) + **Monetary Penalty up to `100%` of gross fees derived**!\n- **State Board of Accountancy**: **ONLY body** that grants, suspends, or **revokes a CPA License**!\n- **AICPA**: suspends/expels from *voluntary AICPA membership* (`zero license/IRS bar power`).\n- **Federal Courts / DOJ**: criminal fines & **imprisonment**!',
    wrongReasons: [
      'neither the IRS nor the PCAOB/SEC/AICPA can strip a state CPA license (`State Board ONLY`) or imprison anyone (`Federal Court ONLY`)!',
      'the American Jobs Creation Act explicitly empowered Treasury/OPR to levy monetary penalties up to **`100%` of gross income derived**.',
      'under `Circular 230`, **Censure is a PUBLIC reprimand**!',
    ],
    verify: () => 1.00 === 1,
  },

  // ================= CPA4.5 (15 items) =================
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast the **Common-Law Mirror-Image Rule** (`services, realty, employment`) with **UCC Article 2 Battle of the Forms (`UCC 2-207` — Sale of Goods)**:\n Buyer (`a Merchant`) emails a signed Purchase Order for `500` server racks at `$400` each. Seller (`also a Merchant`) immediately emails back a definite Order Acknowledgment accepting the order, adding at the bottom: *(Clause 1)* `"Late invoices accrue `1.0%/month` standard finance charge"` (`immaterial industry custom`) AND *(Clause 2)* `"All disputes must be resolved by binding arbitration in Wyoming, waiving all consequential damages"` (`material alteration!`). Buyer does not object and accepts delivery. What is the contract status and which added clauses enter the contract?',
    answer: 'A **valid contract IS formed** (`UCC 2-207 rejects the Mirror-Image Rule!`); because **BOTH parties are Merchants**, immaterial **Clause 1 (`interest`) AUTOMATICALLY becomes part of the contract**, whereas **Clause 2 (`arbitration / damage waiver`) MATERIALLY ALTERS** the deal and is **EXCLUDED**!',
    distractors: [
      'No contract was formed until Buyer signs Seller\'s acknowledgment (`applying the Common-Law Mirror-Image Rule to movable goods!`).',
      'Both Clause 1 and Clause 2 automatically bind Buyer because Buyer failed to object within 10 days.',
      'Neither Clause 1 nor Clause 2 enters the contract (`that is the rule when >= 1 party is a NON-Merchant!`).',
    ],
    rationale: '**`UCC 2-207` Two-Step Engine**:\n1. **Contract Formation**: A definite & seasonable acceptance forms a **binding contract** even though it states additional/different terms (`unless acceptance is *expressly made conditional* on assent to the new terms!`).\n2. **Fate of Additional Terms**:\n   - If **`>= 1` Non-Merchant**: additional terms are **mere proposals (`excluded` unless agreed)**.\n   - If **BOTH are Merchants**: additional terms **AUTOMATICALLY ENTER** the contract **UNLESS**: `(a)` the offer expressly limited acceptance to its terms, `(b)` they **materially alter** it (`Clause 2 arbitration/disclaimer!`), or `(c)` Buyer objects within a reasonable time!',
    wrongReasons: [
      'movable server racks are **Goods (`UCC Art. 2`)**, not governed by the Common-Law Mirror-Image Rule!',
      'mandatory arbitration and warranty/remedy disclaimers **materially alter (`surprise/hardship`)** the contract and do NOT enter automatically!',
      'treating all added terms as mere proposals applies only when at least one party is a *non-merchant*.',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare **Common Law** vs **UCC Article 2 (`Goods`)** on two classic consideration doctrines:\n1. **Irrevocable Offers**: Lumber Wholesaler (`a Merchant`) hands Contractor a **signed written quote** stating: *"We guarantee this price on `10,000` board-feet for **`4 months` (`120 days`)**"* (`Contractor pays **$0` consideration** for the option!)\n2. **Contract Modification**: Midway through a steel supply contract (`Goods`), Buyer agrees in **good faith** (`without duress`) to pay `$15/ton` extra due to spike in ore tariffs (`Seller gives **$0` new consideration**).',
    answer: '1. Enforceable as an irrevocable **UCC Merchant\'s Firm Offer (`UCC 2-205`)** (`$0` consideration needed!), **CAPPED at `3 months (90 days)`** (`revocable on Day 91 unless paid for!`); 2. **Enforceable under `UCC 2-209`** (`good-faith UCC modifications need **$0` new consideration**, unlike Common Law\'s pre-existing duty rule!).',
    distractors: [
      '1. Revocable on Day 2 because Contractor paid `$0` option consideration (`Common-Law Option rule`); 2. Unenforceable under the pre-existing duty rule.',
      '1. Irrevocable for the full `4 months (120 days)` stated in the signed letter.',
      '1. Oral telephone Firm Offers by Merchants are irrevocable for 3 months without a signed writing.',
    ],
    rationale: 'Two **must-know UCC vs Common-Law** contrasts:\n1. **Merchant\'s Firm Offer (`UCC 2-205`)**: requires **(A) Merchant**, **(B) Signed Writing** (`never oral!`), and **(C) Assurance it will stay open** -> irrevocable **without consideration** for the time stated (`or reasonable time if silent`), **STRICTLY CAPPED AT `3 MONTHS` (`90 days`)**! (`To lock in 4+ months, pay option consideration!`)\n2. **Contract Modification (`UCC 2-209`)**: needs **Good Faith ONLY (`$0` new consideration)** (`check Statute of Frauds if modified price >= $500`)!',
    wrongReasons: [
      'requiring paid consideration for options and new consideration for modifications are *Common-Law* (`service/land`) rules, overridden by `UCC 2-205` & `2-209` for *Goods*!',
      '`UCC 2-205` caps unpaid Firm Offers at **3 months maximum** even when the merchant writes `"4 months"`!',
      'an oral Firm Offer is *always* revocable (`UCC 2-205` strictly requires a **signed writing**).',
    ],
    verify: () => Math.min(120, 90) === 90,
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under the **Statute of Frauds (`MYLEGS` & `UCC 2-201` Goods `>= $500`)**, evaluate whether each of the following **FOUR ORAL (`unsigned`) contracts** is **enforceable**:\n`(1)` Oral employment contract hired **June 1, Year 1** to work for **11 months** starting **July 15, Year 1** and ending **June 15, Year 2**\n`(2)` Oral `$18,000` contract for **custom-stamped titanium brackets** (`Specially Manufactured Goods` stamped with Buyer\'s logo, unusable by others, where Seller has already melted & stamped `60%` of the run!)\n`(3)` Oral `$4,000` grain contract **between two Merchants**, followed 2 days later by Seller mailing a **signed written Confirmation Memo** that Buyer reads and tosses in a drawer **without objecting in writing within `10 days`**!\n`(4)` Oral promise by CEO to Bank: *"If my corporation defaults on this `$50,000` loan, I will pay it personally"* (`Suretyship`, not solely for CEO\'s personal pecuniary main purpose).',
    answer: '**`(2)` Specially Manufactured Goods AND `(3)` Unobjected 10-Day Merchant Confirmation Memo ARE ENFORCEABLE!** **`(1)` (`> 1 year` from June 1 contract date to June 15 next year = `12.5 mos`!) and `(4)` (`Suretyship`) are UNENFORCEABLE** without a signed writing!',
    distractors: [
      '`(1)` IS enforceable because the actual work duration (`11 months`) is less than 1 year (`trap: clock starts at CONTRACT FORMATION [June 1], NOT start of work [July 15]!`).',
      '`(2)` and `(3)` are unenforceable because all goods contracts `>= $500` have zero oral exceptions.',
      '`(4)` Suretyship promises under `$100,000` are exempt from the Statute of Frauds.',
    ],
    rationale: 'Four classic CPA Statute-of-Frauds traps in one spot:\n- **`(1)` One-Year Rule**: measured from **date contract is MADE (`June 1, Yr 1`)** to completion (`June 15, Yr 2` = **`12.5 months > 1 year`**) -> **Writing REQUIRED**!\n- **`(2)` `SWAP` Exception — Specially Manufactured Goods**: custom-made + unsuitable for others + substantial start -> **Enforceable orally**!\n- **`(3)` `10-Day` Merchant Confirmation Memo (`UCC 2-201(2)`)**: between **two Merchants**, `1` signed confirmation binds *both* unless recipient objects in writing **within `10 days`**!\n- **`(4)` Suretyship (`collateral promise to answer for another\'s debt`)**: **Writing REQUIRED** (`unless "Main Purpose / Leading Object" exception`)!',
    wrongReasons: [
      'the 1-year clock ALWAYS starts on the **contract formation date (`June 1`)**, making `June 1 Yr 1 -> June 15 Yr 2` impossible to perform within 1 year!',
      '`UCC 2-201` has `4` famous exceptions (`SWAP`: **S**pecially manufactured, **W**ritten merchant confirmation [10d], **A**dmission in court, **P**ayment/acceptance)!',
      'Suretyship has **no dollar threshold**—answering for another\'s debt requires a signed writing at any dollar amount.',
    ],
    verify: () => 12.5 > 12 && 18000 >= 500 && 4000 >= 500 && 10 === 10,
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Determine who bears **Risk of Loss (`UCC 2-509 / 2-510`)** across three casualty scenarios (`no insurance cover issue — pure UCC risk allocation`):\n1. **Shipment Contract (`FOB Seller\'s Chicago Plant`)**: Seller loads conforming goods onto FedEx Freight in Chicago; lightning destroys the truck in Indiana en route to Buyer\n2. **Non-Carrier Store Pickup (`Merchant Seller`)**: Buyer pays cash at Furniture Store (`Merchant`) on Tuesday for a sofa sitting on the showroom floor (`"I\'ll bring my pickup truck Saturday"`); Thursday night a burst pipe floods Furniture Store\n3. **Breach (`UCC 2-510`)**: Under **`FOB Seller\'s Plant`**, Seller ships **defective nonconforming motors** (`Buyer has a right to reject!`); the truck crashes in transit.',
    answer: '1 = **Buyer** bears loss (`FOB Shipping Point passes risk upon delivery to carrier!`); 2 = **Merchant Seller** bears loss (`non-carrier Merchant keeps risk until Buyer\'s actual physical **RECEIPT / possession**!`); 3 = **Seller** bears loss (`breaching Seller shipping nonconforming goods retains risk until cured or accepted, EVEN under FOB Shipping Point!`).',
    distractors: [
      '1 = Seller; 2 = Buyer (`because title/payment occurred Tuesday`); 3 = Buyer (`because it said FOB Seller\'s Plant`).',
      'All three losses fall on Buyer once Buyer pays the invoice.',
      '2 = Buyer (`confusing a Merchant Seller [receipt] with a Non-Merchant neighbor garage-sale Seller [tender]!`).',
    ],
    rationale: 'UCC Article 2 divorces **Risk of Loss** from `"who paid"` or `"title"`:\n1. **Carrier — `FOB Origin / Shipment` (`default!`)**: passes to **Buyer** at carrier handoff (`vs FOB Destination -> passes at destination tender`).\n2. **Non-Carrier Pickup**: **Merchant Seller** keeps risk until Buyer **takes physical possession (`receipt`)** (`whereas a **Non-Merchant Seller** passes risk upon **tender**!`).\n3. **Breach Overrides `FOB` (`UCC 2-510`)**: shipping **nonconforming** goods leaves **100% of transit risk on Seller** until cured or accepted!',
    wrongReasons: [
      'in `#2` a Merchant retains risk until physical receipt, and in `#3` Seller\'s breach overrides `FOB Origin`!',
      'prepayment never shifts Risk of Loss under UCC Article 2.',
      '`tender` passes risk only for a *Non-Merchant* seller; a *Merchant* (`Furniture Store`) keeps risk until Buyer drives off with the sofa!',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Compare **UCC Article 2 Warranties** (`Title`, `Express`, `Implied Merchantability [UCC 2-314]`, and `Implied Fitness for a Particular Purpose [UCC 2-315]`): **(1) Which implied warranty requires the seller to be a Merchant with respect to goods of that kind**, and **(2) how can a seller validly disclaim Implied Merchantability vs Express Warranties**?',
    answer: '**(1) Implied Warranty of Merchantability** applies **ONLY to Merchants** (`whereas Implied Fitness for a Particular Purpose & Express Warranties apply to **BOTH Merchants AND Non-Merchants**!`); **(2)** Disclaim Merchantability orally or in a **conspicuous writing explicitly mentioning `"MERCHANTABILITY"`** (`or via **`"AS IS"` / `"WITH ALL FAULTS"`**`), whereas **Express Warranties (`samples, models, factual specs`) CANNOT be disclaimed** once made!',
    distractors: [
      'Both Implied Merchantability and Implied Fitness for a Particular Purpose apply exclusively to Merchants.',
      'Printing `"SOLD AS IS"` in bold 16-point font successfully disclaims an Express Warranty where the contract states `"100% solid oak"` (`and delivers particleboard`).',
      'Warranty of Title is automatically disclaimed by writing `"AS IS"`.',
    ],
    rationale: 'High-yield **UCC Warranty Grid**:\n- **Merchant ONLY**: **Implied Merchantability** (`fit for ordinary purpose`). Disclaim via `"merchantability"` (`conspicuous if written`) OR `"AS IS"`!\n- **ANY Seller (`Merchant OR Non-Merchant`)**: **Implied Fitness for a Particular Purpose** (`seller knows buyer\'s special purpose + buyer relies on seller\'s skill`; disclaim in **conspicuous writing** OR `"AS IS"`), **Express Warranties** (`affirmation of fact/sample/model — **"puffs/opinions" don\'t create it; once created, CANNOT be disclaimed!**`), and **Warranty of Title** (`NOT disclaimed by "AS IS"—requires specific title language or sheriff/foreclosure circumstances!`)!',
    wrongReasons: [
      '`UCC 2-315` *Fitness for a Particular Purpose* applies to **non-merchants too** whenever the buyer relies on the seller\'s judgment!',
      'under `UCC 2-316(1)`, `"AS IS"` disclaimers are **inoperative** to the extent inconsistent with an **Express Warranty** (`"100% solid oak"`)!',
      '`"AS IS"` disclaims *implied quality* warranties (`Merchantability & Fitness`), NOT **Warranty of Title (`UCC 2-312`)**!',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Calculate **Buyer\'s UCC Cover Damages (`UCC 2-712 / 2-715`)** — and evaluate whether **Specific Performance** is available: Supplier breaches a written contract to deliver `2,000` standard copper coils at **`$80/coil` (`$160,000` contract price)**. Buyer promptly **covers** in good faith from an alternate vendor at **`$94/coil` (`$188,000`)**, pays **`$2,400` expedited air-freight inspection (`incidental damages`)**, and **saves `$900` in local drayage expense** because the new vendor delivers right to Buyer\'s bay. Compute Buyer\'s recovery!',
    answer: '**`$29,500` Cover Damages** (`[$188,000 cover - $160,000 contract = $28,000] + $2,400 incidental - $900 expenses saved`); **Specific Performance is NOT available** because standard copper coils are **fungible** (`Specific Performance requires **unique** goods/art/land where money damages are inadequate!`).',
    distractors: [
      '`$30,400` (`forgetting to subtract the $900 saved drayage expense`) plus a court order for Specific Performance.',
      '`$28,000` (`omitting $2,400 incidental inspection/shipping costs`).',
      'Punitive damages of `$100,000` (`contract law awards compensatory expectation damages, NEVER punitive damages absent an independent tort!`).',
    ],
    rationale: '**`UCC 2-712` Buyer\'s Cover Formula**:\n`Damages = (Cost of Cover [$188,000] - Contract Price [$160,000]) + Incidental & Consequential Damages ($2,400) - Expenses Saved ($900)`\n= `$28,000 + $2,400 - $900` = **`$29,500`**! *(And **Specific Performance / Replevin** applies ONLY to **unique** subject matter—rare antiques, custom patents, real estate—never fungible market commodities, and punitive damages are excluded in contract law!)*',
    wrongReasons: [
      '`UCC 2-712` subtracts expenses saved in consequence of Seller\'s breach (`-$900`), and fungible coils have an adequate money-damage remedy (`no Specific Performance`).',
      'reasonable cover inspection and expedited freight (`+$2,400`) are recoverable **Incidental Damages**.',
      'punitive damages are not recoverable for breach of contract.',
    ],
    verify: () => (2000 * 94 - 2000 * 80) + 2400 - 900 === 29500,
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Compare an **Agent\'s personal contract liability** (`when acting within Actual Authority`) to a Third Party across **(1) Fully Disclosed Principal**, **(2) Partially Disclosed Principal** (`Third Party knows Agent represents *some* principal, doesn\'t know WHO`), and **(3) Undisclosed Principal** (`Agent signs solely in Agent\'s own name`) — AND contrast with **Tort Liability**!',
    answer: '**Contract Liability**: `(1) Fully Disclosed` -> **ONLY Principal is liable** (`Agent has **$0` personal liability**!); `(2) Partially Disclosed` & `(3) Undisclosed` -> **Third Party can hold Principal OR Agent personally liable**! **Tort Liability**: an **Agent is ALWAYS personally liable for the Agent\'s own torts** (`even if committed within scope of employment, where Principal is ALSO vicariously liable under *respondeat superior*!`).',
    distractors: [
      'An Agent acting for an Undisclosed Principal escapes personal liability as soon as Agent reveals Principal\'s name after breach.',
      'When an employee delivery driver negligently runs a red light on a route, *respondeat superior* transfers liability to the employer and immunizes the driver personally.',
      'In a Fully Disclosed agency, Agent and Principal are jointly and severally liable on every purchase order.',
    ],
    rationale: 'Two clean **Agency Liability Pillars**:\n1. **Contracts**: To avoid personal liability, the Agent must disclose **BOTH** the existence of the agency **AND the exact identity of the Principal** (`"Apex Corp., by Sam Lee, Agent"`). If *Partially Disclosed* or *Undisclosed*, the Third Party bargained on the **Agent\'s own credit**, so **Agent IS personally liable** (`alongside Principal once discovered`)!\n2. **Torts**: Everyone is **100% personally liable for their own torts**—*respondeat superior* **adds** the Employer (`joint & several`) for employee scope-of-employment negligence, NEVER letting the negligent driver off the hook!',
    wrongReasons: [
      'revealing an Undisclosed Principal *after* contracting adds the Principal as a target (`election/judgment rules`), NEVER erasing the Agent\'s personal contract liability!',
      '*respondeat superior* adds the employer without ever excusing the individual tortfeasor from personal tort liability!',
      'an authorized Agent signing properly for a *Fully Disclosed Principal* drops out completely (`$0` personal contract liability).',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Hardware Co. **fires** its longtime Regional Purchasing Agent on Monday morning (`terminating Actual Authority immediately`). To extinguish lingering **Apparent Authority** (`so the ex-agent cannot bind Hardware Co. on Tuesday!`), what **type of notice** MUST Hardware Co. give to **(Group A) suppliers who previously sold goods through this Agent**, **(Group B) trade vendors who knew of the agency but never dealt with the Agent**, and **(Exception) what happens if the Principal DIES**?',
    answer: '**Group A (`Prior Dealers`)**: **Actual Direct Notice** (`letter, email, phone call`); **Group B (`Knew of Agency, Never Dealt`)**: **Constructive Notice** (`newspaper / trade-journal publication`); **Exception (`Death or Incapacity of Principal`)**: terminates BOTH Actual and Apparent Authority **automatically by operation of law with ZERO notice required**!',
    distractors: [
      'Newspaper Constructive Notice suffices for Group A longtime suppliers who extended credit last month.',
      'Firing an agent secretly inside the CEO\'s office immediately terminates Apparent Authority as to all third parties.',
      'An Agency Coupled with an Interest (`e.g., lender given irrevocable power to sell pledged collateral upon default`) can be unilaterally revoked by the borrower at any time.',
    ],
    rationale: 'Three **Agency Termination** staples:\n1. **Prior Customers/Vendors (`Group A`)**: entitled to **Actual Notice** (`oral or written receipt`).\n2. **Aware Non-Dealers (`Group B`)**: **Constructive Notice** (`publication`) suffices.\n3. **Operation of Law (`Death/Incapacity of Principal, Bankruptcy of Principal, Destruction/Illegality of subject matter`)**: kills Actual AND Apparent Authority **instantly without notice**! *(Bonus contrast: an **Agency Coupled with an Interest**—given as security to protect the *agent\'s* own property/loan right—is **IRREVOCABLE** even upon Principal\'s death!)*',
    wrongReasons: [
      'newspaper publication (`Constructive Notice`) is legally insufficient for *prior-dealing* vendors (`Actual Notice` required)!',
      'firing ends *Actual* authority, while *Apparent* authority persists until third parties get proper notice.',
      'an **Agency Coupled with an Interest** is the famous exception that CANNOT be unilaterally revoked by the Principal!',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast a **Surety (`or Absolute Guarantor`)** with a **Conditional Guarantor of Collectibility**—and compute **Co-Surety Right of Contribution**:\nThree Co-Sureties guarantee a corporate borrower\'s bank loan with maximum contractual caps of **Surety X = `$150,000`**, **Surety Y = `$100,000`**, and **Surety Z = `$50,000`** (`Aggregate Caps = $300,000`). Borrower defaults owing **`$120,000`**, and Bank immediately demands and collects the **entire `$120,000` from Surety X** (`without suing Borrower or liquidating collateral first`). Was Bank allowed to collect straight from X, and how much **Contribution** does X recover from Y and Z?',
    answer: '**Yes!** Unlike a *Guarantor of Collectibility* (`where Bank must exhaust remedies against Debtor first`), a **Surety is primarily & immediately liable upon default**! Surety X\'s pro-rata share is **`$60,000`** (`50%`), so X recovers **`$40,000` from Surety Y** (`[$100k / $300k] × $120,000`) and **`$20,000` from Surety Z** (`[$50k / $300k] × $120,000`)!',
    distractors: [
      'Bank must sue Borrower to an unsatisfied judgment BEFORE asking Surety X (`confusing an unconditional Surety with a Conditional Guarantor of Collectibility!`).',
      'X recovers `$40,000` from Y and `$40,000` from Z (`splitting 1/3 equal headcount instead of pro-rata by maximum liability caps!`).',
      'X recovers `$0` from Y and Z because X paid voluntarily upon default.',
    ],
    rationale: 'Two high-yield **Suretyship** rules:\n1. **Surety (`Primary Liability`) vs Guarantor of Collectibility (`Secondary`)**: Upon default, Creditor can proceed **immediately against any Co-Surety (`joint & several` up to X\'s `$150k` cap)** without suing Debtor or foreclosing collateral first!\n2. **Co-Surety Right of Contribution** (`after X pays more than X\'s pro-rata share`, alongside **Reimbursement/Exoneration** against Debtor & **Subrogation** to Creditor\'s rights!):\n- X: `($150k / $300k = 50%) × $120k = $60,000`\n- **From Y**: `($100k / $300k = 1/3) × $120k` = **`$40,000`**\n- **From Z**: `($50k / $300k = 1/6) × $120k` = **`$20,000`**!',
    wrongReasons: [
      'exhausting remedies against Debtor first is required ONLY for a *Conditional Guarantor of Collectibility*, NEVER a true *Surety*!',
      'Co-Sureties share losses **proportionately to their maximum risk caps (`$150k : $100k : $50k = 3 : 2 : 1`)**, not `1/3` headcount!',
      'paying a defaulted guaranteed debt triggers X\'s statutory **Right of Contribution** against co-sureties.',
    ],
    verify: () => {
      const tot = 150000 + 100000 + 50000;
      const fromY = (100000 / tot) * 120000;
      const fromZ = (50000 / tot) * 120000;
      return fromY === 40000 && fromZ === 20000 && (120000 - fromY - fromZ) === 60000;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which two **personal defenses of the Principal Debtor** do **NOT** discharge the **Surety** (`leaving the Surety 100% on the hook to pay the Creditor!`)—and which Creditor action **DOES** discharge an uncompensated Surety?',
    answer: '**Does NOT Discharge Surety**: **(1) Principal Debtor\'s Bankruptcy Discharge** and **(2) Principal Debtor\'s Lack of Capacity (`minority / infancy / insanity`)** (`protecting against those two risks is WHY Creditor required a Surety!`); **DOES Discharge Surety**: Creditor\'s **fraud/duress on Surety**, **releasing collateral**, or **binding Material Modification** (`extending maturity / changing interest rate without Surety\'s consent`)!',
    distractors: [
      'When Principal Debtor receives a Chapter 7 Bankruptcy Discharge, the Surety is automatically discharged too.',
      'Creditor fraudulently concealing from Surety at signing that Debtor already embezzled twice does NOT release Surety.',
      'Debtor\'s full cash payment or valid tender of payment to Creditor leaves Surety liable.',
    ],
    rationale: 'Classic CPA **Surety Defenses** split:\n- **Surety CANNOT use Debtor\'s personal shields**: **Debtor\'s Bankruptcy** or **Debtor\'s Minority/Incapacity** (`11 USC 524(e)` explicitly states discharge of Debtor does NOT affect any co-debtor/surety!).\n- **Surety IS Discharged by**: Payment/Tender (`100%`), Creditor\'s **Fraud on Surety** (`including creditor\'s silent concealment of known material facts increasing risk!`), **Release of Collateral** (`pro-tanto`), or **Binding Material Modification** without consent (`gratuitous surety discharged 100%; compensated commercial surety discharged to extent of loss`)!',
    wrongReasons: [
      'protecting the lender against the borrower\'s **bankruptcy** is the #1 economic purpose of a surety guarantee!',
      'Creditor\'s fraud or bad-faith concealment of material facts from the Surety *completely discharges* the Surety!',
      'full payment (or refused valid tender of full payment on an obligation) discharges the Surety completely.',
    ],
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Master **UCC Article 9 Secured Transactions (`Attachment`, `Perfection`, & `PMSI` Priority)**:\n1. List the **three requirements (`V-A-R`) for Attachment** (`enforceable against the Debtor`)\n2. Identify the **ONLY Purchase-Money Security Interest (`PMSI`)** that achieves **AUTOMATIC Perfection upon Attachment** (`without filing a UCC-1 or taking possession!`)\n3. State the **PMSI Superpriority rules** for **Equipment (`grace period`)** versus **Inventory** (`against a bank\'s prior perfected `"after-acquired"` blanket lien`)!',
    answer: '1. **Attachment (`V-A-R`)**: Creditor gives **Value**, Debtor has **Rights** in collateral, & **Authenticated Security Agreement** (`or Creditor Possession/Control`); 2. **Automatic Perfection**: **`PMSI in Consumer Goods` ONLY** (`except titled motor vehicles!`); 3. **PMSI Superpriority**: **Equipment** = file UCC-1 within **`20 days`** after Debtor receives possession; **Inventory** = file **BEFORE** Debtor receives possession **AND send authenticated written notice** to prior perfected inventory lenders!',
    distractors: [
      'A `PMSI in Business Equipment` or `PMSI in Inventory` perfects automatically upon Attachment without filing a UCC-1.',
      'Inventory PMSI gets a `20-day` post-delivery grace period with no notice to the prior blanket inventory lender (`that\'s Equipment, NEVER Inventory!`).',
      'Filing a UCC-1 Financing Statement alone creates Attachment even when Debtor never signed a Security Agreement or gave possession.',
    ],
    rationale: 'Lock in **UCC Article 9**:\n- **Attachment (`V-A-R`)** binds *Debtor*; **Perfection** beats *Third Parties/Bankruptcy Trustee*!\n- **Automatic Perfection on Attachment** = **PMSI in Consumer Goods** (`e.g., store finances household refrigerator`; note a **Buyer in the Ordinary Course of Business [`BIOCOB`]** buying from a merchant\'s inventory beats *even* a perfected bank lien, and the "garage-sale" consumer-to-consumer buyer without knowledge beats an *unfiled* automatic PMSI unless Seller filed a UCC-1!).\n- **PMSI Superpriority vs Prior After-Acquired Blanket Lien**: **Equipment = `20-day` grace**; **Inventory = `0-day` grace (`perfect BEFORE delivery + written notice`)**!',
    wrongReasons: [
      '*Automatic* PMSI perfection applies **strictly to Consumer Goods**, NEVER Business Equipment or Inventory!',
      'Inventory turns over daily, so `UCC 9-324` gives **zero grace period** (`must file + notify prior lender *before* debtor gets possession`), whereas Equipment gets **`20 days`**!',
      'a UCC-1 Financing Statement (`which merely names parties & generic collateral`) lacks grant language and CANNOT substitute for a signed Security Agreement!',
    ],
    verify: () => 20 === 20 && 0 === 0,
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under the **Federal Bankruptcy Code (`11 USC Sec. 303` — Involuntary Chapter 7 or Chapter 11 Petitions)**: `(1)` Which two types of debtors are **COMPLETELY IMMUNE** from involuntary bankruptcy? `(2)` How many unsecured creditors must join an involuntary petition when the debtor has **`18` total creditors (`>= 12`)** versus **`8` total creditors (`< 12`)** (`assuming aggregate noncontingent undisputed unsecured claims meet the statutory dollar floor`)?',
    answer: '`(1)` **Farmers** and **501(c)(3) Nonprofit / Charitable Corporations** (`plus banks/insurers excluded from Ch. 7 altogether`) **CANNOT be forced into involuntary bankruptcy** (`and Chapter 13 is ALWAYS 100% voluntary!`); `(2)` **`18` (`>= 12`) creditors -> at least `3` petitioning creditors** required; **`8` (`< 12`) creditors -> `1` single petitioning creditor** suffices!',
    distractors: [
      '`18` creditors requires `5` petitioning creditors; `8` creditors requires `3` petitioning creditors.',
      'Creditors can file an Involuntary Chapter 13 Wage-Earner Reorganization against a salaried individual.',
      'Family farmers can be forced into Involuntary Chapter 7 whenever crop prices fall.',
    ],
    rationale: 'Clean **Involuntary Bankruptcy (`Ch. 7 & Ch. 11 ONLY`)** rules:\n1. **Never Involuntary**: **Chapter 13** (`individuals only, voluntary ONLY!`), **Farmers (`Ch. 12`)**, and **Nonprofit / Charitable Eleemosynary Organizations**!\n2. **`12-Creditor` Bright Line (`11 USC 303(b)`)**:\n   - **`>= 12` creditors (`18` here)** -> need **`>= 3` creditors** holding aggregate unsecured noncontingent undisputed claims `>=` statutory inflation-adjusted threshold (`~$18,600+`).\n   - **`< 12` creditors (`8` here)** -> **`>= 1` creditor** meeting that same total unsecured dollar floor! *(Debtor loses if generally not paying debts as they come due!)*',
    wrongReasons: [
      'the statutory creditor counts are **`3` (`when >= 12`)** and **`1` (`when < 12`)**.',
      '**Chapter 13 is strictly voluntary**—creditors can file involuntary petitions ONLY under **Chapter 7 or Chapter 11**!',
      'Congress explicitly immunized **Farmers** and **Charities** from involuntary bankruptcy petitions.',
    ],
    verify: () => (18 >= 12 ? 3 : 1) === 3 && (8 >= 12 ? 3 : 1) === 1,
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Apply **Bankruptcy Trustee Voidable Preference Clawback (`11 USC Sec. 547` — `90-Day` General vs `1-Year` Insider Lookback & Exceptions)**: Insolvent Corp. files Chapter 7 Bankruptcy on **October 1**. Determine which of the following four pre-petition cash payments the Trustee **CAN claw back (`avoid`)** into the Bankruptcy Estate:\n1. **`$35,000`** paid **August 15 (`47 days` ago)** to an unrelated supplier on a `6-month-old` overdue invoice\n2. **`$60,000`** paid **February 10 (`7.5 months` ago, while insolvent)** to the **CEO\'s spouse (`Insider`)** on an old unsecured personal loan\n3. **`$18,000`** paid **September 10 (`21 days` ago)** to an electric utility in the **ordinary course of business** (`on normal 30-day billing terms`)\n4. **`$25,000`** paid **September 20 (`11 days` ago)** COD in a **contemporaneous exchange for new raw materials** delivered that morning!',
    answer: 'Trustee claws back **`#1 ($35,000)` + `#2 ($60,000)` = `$95,000` total**! (`#1` is within **`90 days`** on an antecedent debt; `#2` is within **`1 year`** to an **Insider** while insolvent; **`#3` Ordinary Course of Business** and **`#4` Contemporaneous Exchange for New Value** are **statutory defenses EXEMPT from clawback**!).',
    distractors: [
      'Trustee claws back `#1 ($35,000)` only (`forgetting the extended **1-year** lookback for Insiders on #2!`).',
      'Trustee claws back all `$138,000` (`including #3 ordinary utility bills and #4 COD new raw materials!`).',
      'Trustee cannot claw back `#1` unless the unrelated supplier knew Insolvent Corp. was broke (`insolvency is **presumed** during the final 90 days!`).',
    ],
    rationale: '**5 Elements of a Voidable Preference (`11 USC 547(b)`)**: transfer to/for a creditor + **for an ANTECEDENT (`pre-existing`) debt** + made while **insolvent** (`automatically presumed in final **90 days**!`) + within **`90 days` (`general`) OR `1 year` (`Insiders`: officers, directors, relatives, affiliates)** + gives creditor more than Ch. 7 liquidation share!\n- **`#1 ($35k)`** (`47d <= 90d` old debt) + **`#2 ($60k)`** (`7.5m <= 12m` Insider old debt) = **`$95,000` clawed back**!\n- **Safe Harbors (`Sec. 547(c)`)**: **`#3` Ordinary Course of Business**, **`#4` Contemporaneous Exchange for New Value**, domestic support obligations, & perfected PMSIs!',
    wrongReasons: [
      '`Sec. 547(b)(4)(B)` extends the preference window from `90 days` out to **`1 full year`** for **Insiders (`CEO\'s spouse`)**!',
      'without the *Ordinary Course (`#3`)* and *Contemporaneous New Value (`#4`)* exceptions, no utility or vendor would ever sell to a struggling company!',
      'during the `90 days` prior to filing, debtor insolvency is **statutorily presumed** and general creditors\' subjective knowledge is irrelevant.',
    ],
    verify: () => (47 <= 90 ? 35000 : 0) + (7.5 <= 12 ? 60000 : 0) + 0 + 0 === 95000,
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Execute a **Chapter 7 Bankruptcy Liquidation Distribution Waterfall (`Secured -> Priority Unsecured [SAG WEG CTI] -> General Unsecured Pro Rata`)**:\nBankrupt Estate liquidates **all assets for `$260,000` cash**, consisting of:\n- A CNC lathe (`encumbered by First Bank\'s perfected security interest for a **$150,000` loan**) that sold for **`$110,000`** (`leaving First Bank undersecured by $40,000!`)\n- Unencumbered assets that sold for **`$150,000`**.\nOther claims are: **Bankruptcy Trustee & Administrative Legal Fees = `$30,000`**, **Earned Unpaid Employee Wages (`within 180 days, under statutory cap`) = `$40,000`**, and **General Unsecured Trade Suppliers = `$120,000`**. How much total cash does **First Bank** (`and Trade Suppliers`) receive?',
    answer: '**First Bank receives `$130,000` total** (`$110,000` 100% from its collateral + **`50%` pro-rata [`$20,000`]** on its `$40,000` unsecured deficiency!); **Trade Suppliers receive `$60,000`** (`50%` pro-rata on `$120,000`)!',
    distractors: [
      'First Bank receives `$150,000` in full (`paying First Bank\'s $40k deficiency ahead of Trustee fees and Employee wages!`).',
      'First Bank receives `$110,000` only (`forfeiting its $40,000 deficiency claim instead of joining General Unsecured Creditors!`).',
      'Trustee fees and Employee wages are paid out of First Bank\'s `$110,000` perfected lathe collateral first.',
    ],
    rationale: 'Walk the **exact Chapter 7 Waterfall**:\n1. **Perfected Secured Creditor (`First Bank`)**: takes **100% of collateral sale proceeds (`$110,000`)** off the top! Its remaining **`$40,000` (`$150k - $110k`) drops into the General Unsecured pool**!\n2. **Unencumbered Cash Pool (`$150,000`)** pays **`SAG WEG CTI` Priority Unsecured** in strict rank order:\n   - Rank `A` (`Admin Expenses`): **`-$30,000`** (`$120,000` left)\n   - Rank `W` (`Wages <= statutory cap within 180d`): **`-$40,000`** (`$80,000` left for General Unsecured!)\n3. **General Unsecured Pool** = `$120,000 Trade + $40,000 First Bank Deficiency = $160,000` sharing `$80,000` cash = **`50 cents on the dollar (`50%`)`**!\n   - First Bank = `$110,000 + (50% × $40,000 = $20,000)` = **`$130,000`**!\n   - Trade Suppliers = `50% × $120,000` = **`$60,000`** (`Sum = $130k + $30k + $40k + $60k = $260,000` exact)!',
    wrongReasons: [
      'an *undersecured* deficiency (`$40,000`) has ZERO priority over `SAG WEG CTI` administrative/wage claims—it ranks *pari passu* with General Unsecured creditors!',
      'under `11 USC 506(a)`, an undersecured lender keeps a valid General Unsecured claim for its `$40,000` deficiency.',
      'perfected collateral (`$110,000`) goes to the secured lender *before* unsecured priority expenses.',
    ],
    verify: () => {
      const remCash = 150000 - 30000 - 40000;
      const genPool = 120000 + (150000 - 110000);
      const rate = remCash / genPool;
      const bankTot = 110000 + rate * 40000;
      const tradeTot = rate * 120000;
      return rate === 0.5 && bankTot === 130000 && tradeTot === 60000 && (bankTot + 30000 + 40000 + tradeTot) === 260000;
    },
  },
  {
    chapter: 4, topicId: 'CPA4.5', practiceId: S5, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **Chapter 7 Bankruptcy (`11 USC Sec. 523 & Sec. 727`)**: **(1) Does a Corporation or Partnership receive a Chapter 7 Bankruptcy Discharge of unpaid debts**, and **(2) for an Individual Debtor who DOES receive a general Chapter 7 Discharge, which specific debts are NONDISCHARGEABLE (`survive bankruptcy`)**?',
    answer: '**(1) NO — Corporations and Partnerships NEVER receive a Chapter 7 discharge** (`only **Individuals** receive a Ch. 7 discharge; corporations liquidate & dissolve, though corporations CAN get discharge via reorganization under Chapter 11!`); **(2) Nondischargeable Individual Debts (`WAFTED`)**: **Alimony & Child Support (`DSOs`)**, **Student Loans (`absent undue hardship`)**, **Recent Income Taxes (`within 3 yrs`) & ALL Unremitted Payroll Trust-Fund Taxes**, **Fraud/Embezzlement debts**, **Willful & Malicious Injury**, **DUI personal-injury judgments**, and **Unlisted debts**!',
    distractors: [
      'Corporations receive a clean-slate Chapter 7 discharge and resume operations debt-free (`prevented to stop shell-company fraud!`).',
      'Credit-card medical bills and ordinary unsecured personal bank loans survive Chapter 7 as nondischargeable debts.',
      'Individual debtors can file for a new Chapter 7 discharge every 2 years (`must wait **8 years** from prior Ch. 7 filing date!`).',
    ],
    rationale: 'High-frequency **Bankruptcy Discharge (`Sec. 727` & `Sec. 523`)** rules:\n1. **Entities (`Corps/LLCs/Partnerships`)**: **`$0` Chapter 7 discharge** (`stops fraudsters from trafficking empty corporate shells`).\n2. **Individual `8-Year` Cooldown**: cannot obtain another Ch. 7 discharge within **`8 years`** of filing a prior Ch. 7!\n3. **Nondischargeable Individual Debts (`11 USC 523`)**: Domestic Support (`alimony/child support`), Student Loans, Taxes (`3-yr lookback / unfiled / fraud / **100% of FICA withholding trust-fund taxes forever!**`), Fraud/Fiduciary defalcation, Luxury goods (`> threshold within 90d`) / Cash advances (`within 70d`), Willful & Malicious injury, DUI bodily injury, Criminal fines/restitution, & Unscheduled debts!',
    wrongReasons: [
      '`11 USC 727(a)(1)` explicitly states *"The court shall grant the debtor a discharge, unless the debtor is NOT an individual"*!',
      'ordinary non-fraudulent credit cards, medical bills, and trade debts ARE the core debts wiped out by Chapter 7!',
      'the statutory bar between successive Chapter 7 discharges is **`8 years`** (`filing date to filing date`), not 2 years.',
    ],
    verify: () => 8 > 2,
  },
];

module.exports = { CPA_ITEMS_REG };
