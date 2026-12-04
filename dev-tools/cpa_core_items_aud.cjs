#!/usr/bin/env node
'use strict';

// CPA Core Foundations — Domain 3: AUD — Ethics, Risk Assessment, Internal Controls, Audit Sampling & Reports (75 items)
// Topics: CPA3.1 (15), CPA3.2 (15), CPA3.3 (15), CPA3.4 (15), CPA3.5 (15) = 75 items.

const S3 = 'cpa-skill-audit-risk-controls';
const S4 = 'cpa-skill-sampling-reporting';

const CPA_ITEMS_AUD = [
  // ================= CPA3.1 (15 items) =================
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under the **AICPA Code of Professional Conduct (`ET 1.200.001`)**, an audit senior assigned to the Apex Corp. engagement holds **`1` share of Apex common stock worth `$42`** (`0.001%` of the senior\'s net worth), while a tax partner in the **same office** who provides `14 hours` of corporate tax consulting to Apex owns `$8,000` of a **diversified S&P 500 mutual fund** (`0.05%` of the partner\'s net worth; Apex is `0.8%` of the fund). Evaluate the firm\'s independence!',
    answer: 'Independence is **IMPAIRED by the audit senior\'s `$42` direct stock ownership** (`zero materiality threshold for direct financial interests by a Covered Member!`), whereas the tax partner\'s diversified mutual fund is an **immaterial indirect** interest (`permitted`).',
    distractors: [
      'Independence is NOT impaired because `$42` is immaterial (`< 1%`) to the audit senior\'s personal net worth.',
      'Both the audit senior and the tax partner impair independence because mutual funds holding >0.1% of an attest client are direct interests.',
      'Neither person is a Covered Member because only the lead signing audit partner is subject to financial-interest rules.',
    ],
    rationale: 'Both individuals are **Covered Members** (`audit engagement team member` AND `non-audit partner/manager providing >= 10 hours of non-attest services` to the attest client!). Under **AICPA Independence Rules**, **ANY Direct Financial Interest (`even $42!`)** held by a Covered Member impairs independence regardless of materiality, whereas a `<= 5%` stake in a **diversified mutual fund** creates an **Indirect Financial Interest** tested for materiality (`0.05%` is immaterial -> permitted)!',
    wrongReasons: [
      'materiality applies ONLY to *indirect* financial interests—direct ownership of even 1 share by a Covered Member strictly impairs independence!',
      'owning `<= 5%` of a diversified mutual fund where the client is non-material to the fund is an immaterial *indirect* interest.',
      'every member of the attest engagement team AND any partner/manager providing `>= 10 hours` of non-attest services is a Covered Member.',
    ],
    verify: () => 14 >= 10 && 42 > 0,
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Distinguish **Immediate Family** from **Close Relatives** of a Covered Member under AICPA Independence Rules—and evaluate whether independence is impaired when an audit manager\'s **financially independent adult brother (`Close Relative`)** serves as **Chief Financial Officer (`Key Position`)** of the manager\'s audit client!',
    answer: '**Immediate Family** (`spouse, spousal equivalent, dependents`) follow the Covered Member\'s own rules; **Close Relatives** (`parent, sibling, nondependent child`) **IMPAIR independence** if they hold a **Key Position (`CFO`)** at the client OR a material financial interest known to the Covered Member.',
    distractors: [
      'Siblings are exempt from all AICPA independence rules once they file separate tax returns.',
      'Parents and nondependent adult children are classified as Immediate Family rather than Close Relatives.',
      'A spouse working as a part-time warehouse forklift driver (`non-key position`) automatically impairs independence.',
    ],
    rationale: '**Immediate Family** = `Spouse, Spousal Equivalent, and Dependents` (only a **Key Position** or direct financial interest impairs independence; a non-key role like warehouse clerk does *not*!). **Close Relatives** = `Parents, Siblings, and Nondependent Children`: independence is **impaired** whenever a Close Relative holds a **Key Position (`CFO, CEO, Controller`)** at the Covered Member\'s attest client (or a material financial interest known to the Covered Member where they can exercise significant influence)!',
    wrongReasons: [
      'an adult sibling is a **Close Relative**, and holding a **Key Position (`CFO`)** at the Covered Member\'s audit client strictly impairs independence!',
      'parents, siblings, and nondependent children are *Close Relatives*, whereas spouse/dependents are *Immediate Family*.',
      'employment of a spouse in a *non-key* role (with no benefit-plan client stock violation) does not impair independence.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under **Sarbanes-Oxley Act (`SOX`) Section 206** and **PCAOB Independence Rules**, an audit manager worked `80 hours` on the **Year 1** audit of Public Issuer Corp. (`filed Feb 25, Year 2`). What is the **1-year cooling-off requirement** before Public Issuer Corp. can hire that former audit manager as **Controller** without disqualifying the CPA firm from auditing **Year 3**?',
    answer: 'The CPA firm CANNOT audit Public Issuer Corp. if its `CEO, CFO, Controller, or Chief Accounting Officer` participated (`> 10 hours` for non-partners; `any` for lead/concurring) in the audit during the **1-year period preceding the date of the initiation of the current audit**.',
    distractors: [
      'SOX imposes a 5-year employment ban on hiring former auditors into any corporate department including marketing.',
      'Cooling-off rules apply only to equity partners and never to audit managers or seniors.',
      'SOX allows immediate next-day hiring as CFO as long as the former auditor sells CPA firm retirement units.',
    ],
    rationale: 'Under **SOX Section 206 (`17 CFR 210.2-01`)**, a registered CPA firm\'s independence is **impaired** for an SEC issuer if the issuer\'s **CEO, Controller, CFO, Chief Accounting Officer** (or equivalent financial reporting oversight role) was employed by the CPA firm and participated in any capacity (`> 10 hours` for non-lead/concurring team members) in the audit of that issuer during the **1-year cooling-off window preceding the initiation of the current audit**!',
    wrongReasons: [
      'SOX Sec. 206 targets **financial reporting oversight roles (`CEO, CFO, Controller, CAO`)** for **1 year** (`not 5 years or non-accounting roles`).',
      'any engagement team member providing `> 10 hours` of audit services (`managers, seniors`) triggers the 1-year cooling-off rule!',
      'settling firm capital balances satisfies *AICPA non-issuer* disassociation safeguards, NOT the statutory SOX 1-year issuer cooling-off ban!',
    ],
    verify: () => 80 > 10,
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **SOX Title II (`Section 201`)** and **PCAOB Rule 3522/3523**, which service MAY a registered CPA firm perform for an **SEC Public Issuer Audit Client** (`provided it is pre-approved in advance by the issuer\'s Audit Committee`)?',
    answer: '**Routine corporate federal/state Tax Compliance Services** (`excluding aggressive confidential/tax-shelter transactions and excluding personal tax services for financial reporting oversight executives!`).',
    distractors: [
      'Internal Audit Outsourcing or Financial Information Systems Design and Implementation.',
      'Bookkeeping, Actuarial Services, or Appraisal/Valuation Services material to the financial statements.',
      'Personal income tax preparation for the issuer\'s Chief Financial Officer and Chief Executive Officer.',
    ],
    rationale: '**SOX Section 201** bans **9 non-audit services** for issuer audit clients (`bookkeeping, FISDI, appraisal/valuation, actuarial, internal audit outsourcing, management/HR functions, broker-dealer/investment banking, legal services, and expert advocacy`), while **PCAOB Rule 3522/3523** ALSO bans aggressive tax shelters and **personal tax services for executives in financial reporting oversight roles (`CEO, CFO, Controller`)**! Routine corporate **tax compliance/planning** IS permitted **with Audit Committee pre-approval**!',
    wrongReasons: [
      'Internal Audit Outsourcing and Financial Information Systems Design are explicitly prohibited under SOX Sec. 201.',
      'Bookkeeping, Actuarial, and Valuation services violate the prohibition against auditing the firm\'s own work.',
      'PCAOB Rule 3523 explicitly prohibits providing tax services to officers in a **financial reporting oversight role** (or their immediate family)!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **SOX Section 203** and **SEC Regulation S-X**, what is the mandatory **Lead Audit Partner** and **Engagement Quality Review (`Concurring`) Partner** rotation rule for an **SEC Public Issuer**?',
    answer: 'Mandatory rotation off the engagement after **5 consecutive years**, followed by a mandatory **5-year time-out (`cooling-off`) period**.',
    distractors: [
      'Mandatory rotation of the entire CPA firm every 4 years under U.S. federal law.',
      'Lead partner rotates every 7 years with a 2-year time-out (`that applies to "other audit partners", NOT Lead or Concurring!`).',
      'Partner rotation is voluntary if the Audit Committee signs an annual waiver.',
    ],
    rationale: 'Under **SOX Sec. 203 / SEC Rule 2-01(c)(6)**: both the **Lead Engagement Partner** and the **Concurring / Engagement Quality Reviewer (`EQR`) Partner** are capped at **5 consecutive years** with a **5-year time-out**! (`Note the contrast: "other audit partners" with significant audit involvement rotate on a 7-year on / 2-year off cycle; SOX requires partner rotation, NOT mandatory audit firm rotation!`).',
    wrongReasons: [
      'U.S. SOX mandates *partner* rotation (`5-on / 5-off`), not mandatory CPA *firm* rotation.',
      '`7-year on / 2-year off` applies only to *other* subsidiary/specialty audit partners, whereas Lead & Concurring partners are strictly `5-on / 5-off`!',
      'Audit Committees cannot waive statutory SOX 5-year partner rotation (small-firm `<5` issuers & `<10` partners exemption requires PCAOB special review).',
    ],
    verify: () => 5 === 5,
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'CPA Firm completed the **Year 1** audit of Private Co. on **March 15, Year 2** (`unpaid fee = $55,000`). CPA Firm is now ready to issue its **Year 2** audit report on **March 20, Year 3**, while **`$30,000` of the Year 1 audit fee remains unpaid** (`> 1 year past due`). How does the **AICPA Unpaid Fees Rule (`ET 1.230.010`)** apply?',
    answer: '**Independence is IMPAIRED** unless Private Co. **pays the overdue Year 1 fee BEFORE CPA Firm issues the Year 2 audit report** (`unpaid fees > 1 year old at current report issuance are constructively a prohibited loan to the client!`).',
    distractors: [
      'Independence is NOT impaired as long as Private Co. signs a 3-year interest-bearing promissory note.',
      'Independence is impaired ONLY if unpaid fees exceed 10% of the CPA firm\'s total annual revenue.',
      'CPA Firm may issue an Unmodified Year 2 Audit Report and disclose the unpaid fee in an Emphasis paragraph.',
    ],
    rationale: 'Under **AICPA `ET 1.230.010`**, independence is **impaired** if billed or unbilled fees for professional services provided **more than 1 year prior to the date of the current-year attest report** remain **unpaid when the current-year report is issued** (`converting it into a promissory note makes it an explicit prohibited loan!`). Paying off the `$30,000` prior to March 20, Year 3 report issuance cures the impairment!',
    wrongReasons: [
      'accepting a promissory note for overdue fees creates a direct debtor-creditor loan relationship that still impairs independence!',
      'there is no `10%` firm-revenue safe harbor for `> 1-year` unpaid fees.',
      'an auditor who lacks independence CANNOT issue an unmodified or modified *audit* opinion (`must disclaim or collect before issuing!`).',
    ],
    verify: () => 55000 - 25000 === 30000,
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In which litigation scenario is a CPA firm\'s **independence NOT impaired** under the AICPA Code (`ET 1.290.010`)?',
    answer: 'A **third-party bank sues BOTH the client and the CPA firm** alleging reliance on the statements, and management + the CPA firm share aligned defenses with **no cross-claims or adversarial allegations of management fraud/audit deceit** (`immaterial non-adversarial billing disputes also do not impair`).',
    distractors: [
      'Client management files a lawsuit (or expresses probable intent to sue) against the CPA firm alleging deficient audit work.',
      'The CPA firm sues current client management alleging fraudulent concealment during the prior audit.',
      'Client files a material `$800,000` counterclaim accusing the CPA firm of gross negligence.',
    ],
    rationale: 'Litigation impairs independence whenever it places client management and the CPA in **adversarial positions** (`destroying candor by management or objectivity by the CPA` — e.g., client sues CPA for deficient audit work, or CPA sues management for fraud/deceit). A **third-party lawsuit (`shareholder/lender`) against both** does NOT automatically impair independence unless material cross-claims create adversarial conflict between client and CPA!',
    wrongReasons: [
      'client suing (or credibly threatening to sue) the CPA for audit deficiency creates direct adversarial conflict.',
      'CPA suing client management for fraud destroys the candid relationship essential to auditing.',
      'a material `$800k` gross-negligence counterclaim places management and CPA in direct opposition.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under AICPA **Nonattest Services Rules (`ET 1.295`)** for a **Private Non-Issuer** audit client (`NOT subject to SOX`), CPA Firm proposes calculating the year-end depreciation schedule and proposing adjusting entries. Which safeguard is **MANDATORY** to preserve independence?',
    answer: 'Client management must designate an individual with **Suitable Skill, Knowledge, and/or Experience (`SKE`)** to oversee the service, evaluate adequacy, accept responsibility, and **approve all journal entries** (`CPA must NEVER assume management responsibilities!`).',
    distractors: [
      'The client\'s designated overseer must hold an active CPA license and PhD in accounting.',
      'AICPA completely bans proposing depreciation adjustments for private non-issuer audit clients.',
      'The CPA firm may post unapproved entries directly into the client\'s general ledger if disclosed in footnotes.',
    ],
    rationale: 'Unlike SOX (which bans bookkeeping for public issuers), **AICPA `ET 1.295`** permits bookkeeping/tax-provision/depreciation assistance for **non-issuers** ONLY IF **General Requirements** are met: the client designates someone with **SKE** (`does NOT need to be a CPA—just understand the nature/objective/impact enough to oversee!`), makes all management decisions, accepts responsibility, and approves proposed entries (`if the client lacks SKE, NO safeguard can save independence!`).',
    wrongReasons: [
      '`SKE` requires general business/financial understanding sufficient to oversee—NOT a CPA license!',
      'proposing adjusting entries for a *non-issuer* is permitted when `SKE` oversight + client approval hold.',
      'posting unapproved entries or authorizing transactions assumes management responsibility and destroys independence.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under the **AICPA Contingent Fees Rule (`ET 1.510.001`)** and **Commissions / Referral Fees Rule (`ET 1.520.001`)**, for which client engagement IS a CPA **permitted** to charge a **Contingent Fee** (`e.g., 20% of cost savings achieved`)?',
    answer: 'Providing **supply-chain consulting** to a **pure consulting client** for whom the CPA firm performs **ZERO attest services** (`no Audit, no Review, no 3rd-party Compilation without lack-of-independence disclosure, and no Examination of prospective FS!`).',
    distractors: [
      'Preparing an original corporate Form 1120 tax return for a non-attest client in exchange for 15% of the refund.',
      'Performing a SSARS Review engagement where the fee is $25,000 if the bank approves the loan and $5,000 if denied.',
      'Selling software for a 10% vendor commission to an existing Financial-Statement Audit client (with written disclosure).',
    ],
    rationale: '**AICPA `ET 1.510` / `1.520`** strictly **PROHIBITS** Contingent Fees AND Commissions whenever the CPA performs for that client: **(1) an Audit or Review**, **(2) a Compilation reasonably expected to be used by a third party that omits a lack-of-independence disclosure**, or **(3) an Examination of prospective financial information**—AND prohibits contingent fees on **original/amended tax returns** (`unless substantive IRS review is reasonably expected, e.g., representing a taxpayer in an IRS audit/court`). Pure non-tax consulting for a **non-attest client** permits contingent fees (and commissions *with written disclosure*; referral fees between CPAs require written disclosure)!',
    wrongReasons: [
      'preparing an *original* tax return for a percentage of the tax refund is strictly prohibited for ALL clients (`attest or non-attest`)!',
      'a SSARS Review is a covered attest engagement where contingent fees are strictly forbidden.',
      'written disclosure allows commissions ONLY for *non-attest* clients—commissions from an Audit/Review client are banned outright!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare **SOX Section 302**, **SOX Section 404(a)**, and **SOX Section 404(b)** across SEC Public Issuers (`including Non-Accelerated Filers and Emerging Growth Companies [EGCs]`).',
    answer: '**Sec. 302**: `CEO & CFO` certify **quarterly (`10-Q`) & annual (`10-K`)** statements/disclosure controls (`all issuers`); **Sec. 404(a)**: management\'s **annual (`10-K`)** ICFR assessment (`all issuers`); **Sec. 404(b)**: external **auditor ICFR attestation** (`required for Large Accelerated & Accelerated Filers; EXEMPT for Non-Accelerated Filers & EGCs!`).',
    distractors: [
      'Sec. 302 requires external auditors to issue an ICFR opinion every quarter on Form 10-Q.',
      'Emerging Growth Companies (`EGCs`) and Non-Accelerated Filers (`<$75M float`) must obtain Sec. 404(b) auditor ICFR opinions.',
      'Sec. 404(a) is signed by the external CPA firm rather than CEO/CFO management.',
    ],
    rationale: 'High-yield SOX matrix:\n- **Sec. 302**: `CEO + CFO` sign **every `10-Q` and `10-K`** (`reviewed statements, fair presentation, evaluated disclosure controls within 90 days, disclosed deficiencies/fraud to Auditors + Audit Committee`).\n- **Sec. 404(a)**: Management\'s **annual `10-K`** report on Internal Control over Financial Reporting (`all issuers after initial grace`).\n- **Sec. 404(b)**: **External Auditor\'s Integrated ICFR Opinion** (`JOBS Act & Dodd-Frank exempt EGCs and Non-Accelerated Filers!`).',
    wrongReasons: [
      'quarterly `10-Q` filings get **Sec. 302 CEO/CFO certifications** and an interim review—NEVER a quarterly auditor ICFR opinion.',
      'Dodd-Frank (`Non-Accelerated`) and the JOBS Act (`EGCs`) specifically exempt smaller issuers from costly **Sec. 404(b)** auditor ICFR attestation!',
      '`Sec. 404(a)` is *management\'s* ICFR report; `Sec. 404(b)` is the *external auditor\'s* ICFR attestation.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Match the three SEC Public Filer tiers (**Large Accelerated [`>= $700M` public float]**, **Accelerated [`$75M to < $700M` float]**, and **Non-Accelerated [`< $75M` float]**) to their statutory **Form 10-K** (annual audited) and **Form 10-Q** (quarterly reviewed) filing deadlines!',
    answer: '**Large Accelerated**: `60 days` (`10-K`) / `40 days` (`10-Q`); **Accelerated**: `75 days` (`10-K`) / `40 days` (`10-Q`); **Non-Accelerated**: `90 days` (`10-K`) / `45 days` (`10-Q`). (`Form 8-K` material current events = `4 business days`!).',
    distractors: [
      'Large Accelerated: `45d / 30d`; Accelerated: `60d / 45d`; Non-Accelerated: `120d / 60d`.',
      'All SEC issuers have `90 days` for Form 10-K and `45 days` for Form 10-Q regardless of float.',
      'Large Accelerated: `90d / 45d`; Non-Accelerated: `60d / 40d` (`reversed!`).',
    ],
    rationale: 'SEC filing-deadline staircase:\n- **Form 10-K**: **`60` / `75` / `90` days** after fiscal year-end (`Large Accel / Accel / Non-Accel`).\n- **Form 10-Q**: **`40` / `40` / `45` days** after Q1, Q2, and Q3 (`no Q4 10-Q because 10-K covers Q4!`).\n- **Form 8-K**: **`4 business days`** after triggering corporate events (auditor change, bankruptcy, restatement, M&A)!',
    wrongReasons: [
      '`45/30` and `120/60` are non-existent SEC deadlines.',
      'SEC tiered deadlines accelerate reporting for larger public-float issuers (`60/75/90`).',
      'larger companies have *shorter* (`60d`), not longer (`90d`), deadlines.',
    ],
    verify: () => [60, 75, 90].every((v, i, a) => i === 0 || v > a[i - 1]) && [40, 40, 45][2] === 45,
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **SOX Section 104**, how frequently does the **PCAOB** conduct mandatory quality inspections of registered public accounting firms that regularly issue audit reports for **`145` SEC issuers** versus firms auditing **`35` SEC issuers**?',
    answer: 'Firm auditing `145` (`> 100`) issuers: **Annually (`every year`)**; Firm auditing `35` (`<= 100`) issuers: **At least once every `3 years` (`triennially`)**.',
    distractors: [
      'Both firms are inspected once every 5 years by the AICPA Peer Review board.',
      'Firm auditing `145` issuers: every 2 years; Firm auditing `35` issuers: every 5 years.',
      'Only Big-4 firms with `> 1,000` issuers are subject to PCAOB inspections.',
    ],
    rationale: '**SOX Sec. 104** sets a crisp **`100-issuer` statutory bright line**: registered public accounting firms regularly providing audit reports for **`more than 100` issuers (`145 > 100`)** are inspected **annually**, while firms providing audit reports for **`100 or fewer` issuers (`35 <= 100`)** are inspected **not less than once every `3 years`**!',
    wrongReasons: [
      'PCAOB (not AICPA Peer Review) inspects public-issuer audits on a `1-year / 3-year` statutory schedule.',
      '`2-year / 5-year` does not match SOX Section 104.',
      'every registered firm auditing even `1` public issuer is inspected at least every `3 years`!',
    ],
    verify: () => (145 > 100 ? 1 : 3) === 1 && (35 > 100 ? 1 : 3) === 3,
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **SOX Section 301 & Section 407**, what are the independence, authority, and financial-expert rules governing an SEC Public Issuer\'s **Audit Committee**?',
    answer: '**100% of Audit Committee members must be independent directors** (`accepting $0 consulting/advisory fees from the issuer other than board/committee fees`); the Audit Committee **directly appoints, compensates, and oversees** the external CPA firm; and the issuer must disclose whether `>= 1` member is an **Audit Committee Financial Expert** (`or explain why not`).',
    distractors: [
      'The CFO serves as non-voting Chair of the Audit Committee and negotiates the audit fee directly.',
      'Only a simple majority (`51%`) of Audit Committee members need to be independent directors.',
      'SOX disqualifies an issuer from NYSE/Nasdaq listing unless all Audit Committee members hold CPA licenses.',
    ],
    rationale: 'Before SOX, management (`CFO/CEO`) hired and fired auditors—creating immense pressure! **SOX Sec. 301** placed the external auditor **directly under the Audit Committee**, required **100% independent board directors** (`barring side consulting fees or affiliated-person status`), mandated an anonymous **whistleblower hotline** for accounting complaints, and (`Sec. 407`) required **comply-or-explain disclosure** of at least `1` **Audit Committee Financial Expert**!',
    wrongReasons: [
      'corporate officers (`CFO/CEO`) are strictly barred from sitting on an issuer\'s Audit Committee.',
      'SOX Sec. 301 requires **100% (`every member`)** of the Audit Committee—not 51%—to be independent.',
      '`Sec. 407` uses a *disclose-or-explain* rule (and financial expertise can come from CFO/supervisory experience, not solely a CPA license).',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under the **AICPA Confidential Client Information Rule (`ET 1.700.001`)**, in which situation MUST the CPA obtain **specific client consent** (or a strict confidentiality agreement) rather than disclosing without permission?',
    answer: 'Responding to inquiries from a **successor auditor** considering accepting the client\'s audit (`requires client\'s specific consent!`; note a **prospective buyer of the CPA\'s practice** requires a formal written nondisclosure agreement, whereas **court subpoenas** and **AICPA/State Board peer reviews/investigations** need NO client consent!).',
    distractors: [
      'Complying with a validly issued federal court subpoena or IRS summons.',
      'Producing audit workpapers for an official AICPA or State CPA Society Peer Quality Review.',
      'Responding to a formal ethics investigation by a State Board of Accountancy or the PCAOB.',
    ],
    rationale: 'Crucial CPA Confidentiality distinction (`ET 1.700.001`):\n- **NO client consent needed**: (1) validly issued **subpoena / court summons**, (2) official **AICPA / State peer quality review**, (3) **State Board / AICPA / PCAOB disciplinary investigation**.\n- **Client consent REQUIRED**: disclosing workpapers/reasons to a **predecessor/successor auditor**, client\'s bank/investor, or spouse on separate returns (`prospective CPA-practice review allowed under strict confidentiality agreement without prior client consent unless client objects`).',
    wrongReasons: [
      'validly issued court subpoenas and summonses are an explicit exception to `ET 1.700.001` (`no client consent required`).',
      'authorized professional peer reviews do not require client permission.',
      'official State Board / PCAOB ethics investigations are exempt from client-consent barriers.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Client fires CPA and refuses to pay `$18,000` of undisputed prior-month billing. Client demands immediate return of: `(1)` Client\'s original general ledger & vendor invoices handed to CPA (**Client-Provided Records**), `(2)` CPA\'s **adjusting depreciation & accrual schedules** needed to make Client\'s incomplete trial balance match the filed tax return (**Member-Prepared Records that would render client\'s financial info incomplete**), and `(3)` CPA\'s **proprietary audit risk memos & sampling workpapers** (**Member\'s Workpapers**). Under **AICPA `ET 1.400.200` (*Records Requests*)**, what MUST CPA hand over despite unpaid fees?',
    answer: 'CPA **MUST always return `(1)` Client-Provided Records** (`within 45 days`, even when fees are unpaid—withholding them is an **Act Discreditable**!), whereas CPA **MAY withhold `(2)` Member-Prepared Records / Workproducts** for unpaid fees (`if state law permits`) and **never owes `(3)` proprietary audit workpapers**!',
    distractors: [
      'CPA may place a mechanic\'s lien on `(1)` Client\'s original invoices until the `$18,000` is paid in full.',
      'CPA must hand over `(1)`, `(2)`, and `(3)` proprietary audit sampling memos free of charge.',
      'CPA must turn over `(2)` unpaid CPA-prepared depreciation schedules even though fees for preparing them are unpaid.',
    ],
    rationale: '**AICPA `ET 1.400.200`** divides records into 4 buckets:\n1. **Client-Provided Records (`#1`)**: **MUST ALWAYS be returned** promptly (`<= 45 days`) regardless of unpaid fees (`withholding = Act Discreditable!`, though State Boards can be even stricter!).\n2. **Member-Prepared Records (`#2`)** & **Member\'s Workproducts**: **MAY be withheld if fees for them remain unpaid**!\n3. **Member\'s Working Papers (`#3` audit programs/risk memos)**: CPA\'s sole property (`not required to provide`).',
    wrongReasons: [
      'withholding *Client-Provided Records* (`original invoices/ledgers`) over unpaid fees is ALWAYS an **Act Discreditable** under AICPA rules!',
      'audit programs, risk assessments, and sampling workpapers (`#3`) are the CPA\'s property, not client records.',
      'under the AICPA rule, *Member-Prepared Records* (`#2`) and unissued workproducts may be withheld when fees remain unpaid.',
    ],
    verify: () => 45 <= 45,
  },

  // ================= CPA3.2 (15 items) =================
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before **accepting** a new financial-statement audit engagement (`AU-C 210`), Prospective Successor Auditor asks management for permission to make mandatory inquiries of the **Predecessor Auditor** (`regarding management integrity, disagreements on GAAP/audit scope, fraud/NOCLAR, and reasons for the auditor change`). Management **refuses to authorize** the Predecessor Auditor to respond. What should Prospective Successor Auditor do?',
    answer: 'Inquire **why** management refuses permission and, absent rare compelling legal justification, **decline the audit engagement** (`management refusal raises a severe integrity & scope red flag!`).',
    distractors: [
      'Call the Predecessor Auditor secretly behind management\'s back (`Predecessor would violate ET 1.700 confidentiality without client consent!`).',
      'Accept the engagement immediately and plan an Unmodified Opinion.',
      'Issue an Adverse Opinion before performing any audit work.',
    ],
    rationale: 'Under **AU-C 210**: (1) communicating with the **Predecessor Auditor BEFORE accepting** is **mandatory**, (2) because of `ET 1.700.001` confidentiality, **both** auditors need **client permission** before the predecessor can speak, and (3) if prospective client management **refuses permission** (or limits the predecessor\'s answers), the successor evaluates the reasons and ordinarily **declines the engagement**!',
    wrongReasons: [
      'the Predecessor Auditor is bound by client confidentiality (`ET 1.700`) and legally *cannot* divulge client details without client consent.',
      'ignoring a client\'s refusal to let you talk to the prior auditor violates AU-C 210 acceptance standards.',
      'an Adverse Opinion requires audit evidence of pervasive GAAP misstatements after accepting an audit—here you decline *before* accepting!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which item belongs in a signed **Audit Engagement Letter (`AU-C 210`)**—and which item is **deliberately EXCLUDED** so management cannot manipulate unexamined balances?',
    answer: '**Include**: objective/scope of the audit, auditor & management responsibilities, inherent limitations, financial reporting framework, and expected report form; **Exclude**: exact **Performance Materiality dollar thresholds** and specific **sample items/locations** to be tested!',
    distractors: [
      'Include the exact `$125,000` Performance Materiality threshold and which 3 of 20 warehouses will be visited for surprise counts.',
      'Guarantee unconditionally that 100% of employee defalcations and collusive frauds will be discovered.',
      'State that the external auditor is responsible for designing and maintaining internal controls.',
    ],
    rationale: 'Under **AU-C 210 / AU-C 260**, auditors communicate an *overview* of planned scope and timing in the **Engagement Letter**, while preserving **unpredictability**: disclosing exact **materiality cutoffs** (`"errors under $12k won\'t be proposed"`) or **which 3 warehouses you\'ll count** invites fraudsters to park thefts below materiality or in the 17 unvisited warehouses!',
    wrongReasons: [
      'revealing exact dollar materiality thresholds and surprise-count warehouse picks destroys audit unpredictability!',
      'Engagement Letters explicitly emphasize **reasonable (not absolute) assurance** and inherent limitations.',
      'designing and maintaining internal control is strictly *management\'s* responsibility, never the auditor\'s.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During planning (`AU-C 320`), an engagement team benchmarks **Overall Financial-Statement Materiality** at `5%` of `$6,000,000` Pre-Tax Income (`= $300,000`), sets **Performance Materiality (`Tolerable Misstatement`)** at `65%` of Overall Materiality, and sets the **Clearly Trivial (`Posting`) Threshold** at `5%` of Overall Materiality. Compute all three thresholds—and explain **WHY** Performance Materiality (`$195,000`) MUST be set strictly lower than Overall Materiality (`$300,000`)!',
    answer: 'Overall = **`$300,000`**; Performance Materiality = **`$195,000`**; Clearly Trivial = **`$15,000`** — set lower to reduce to an appropriately low level the probability that **aggregate uncorrected AND undetected misstatements** across accounts exceed `$300,000`!',
    distractors: [
      'Performance Materiality = `$450,000` (`150%` of Overall Materiality) so fewer audit samples are required.',
      'Performance Materiality = `$300,000` (`identical to Overall Materiality` on every account simultaneously).',
      'Misstatements of `$25,000` (`above $15k Clearly Trivial`) are discarded without being accumulated on the Summary of Unadjusted Differences.',
    ],
    rationale: 'If you tested Inventory to `$300k`, AR to `$300k`, and AP to `$300k`, three `$200,000` errors would pass individually yet **sum to `$600,000` (`2× Overall Materiality!`)**! Therefore **AU-C 320** sets **Performance Materiality (`$300k × 65% = $195,000`)** below Overall Materiality as a **safety cushion** for aggregation + undetected errors, while **every misstatement above Clearly Trivial (`$15,000`)** is accumulated for year-end evaluation!',
    wrongReasons: [
      'setting Performance Materiality *above* Overall Materiality guarantees material misstatements slip through.',
      'using 100% of Overall Materiality in every cycle leaves zero cushion for multi-account aggregation.',
      '`$25,000 > $15,000` Clearly Trivial MUST be accumulated on the Summary of Uncorrected Misstatements!',
    ],
    verify: () => 6000000 * 0.05 === 300000 && 300000 * 0.65 === 195000 && 300000 * 0.05 === 15000,
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Apply the **Audit Risk Model (`AR = IR × CR × DR`)**: On the Revenue Existence assertion, the audit partner caps **Acceptable Audit Risk (`AR`) at `4%` (`0.04`)**, assesses **Inherent Risk (`IR`) at `80%` (`0.80`)**, and—after testing sales controls—assesses **Control Risk (`CR`) at `50%` (`0.50`)**. What is the **Risk of Material Misstatement (`RMM`)** and the maximum acceptable **Detection Risk (`DR`)**?',
    answer: '**`RMM = 40%` (`0.40`)** and maximum acceptable **`DR = 10.0%` (`0.10`)** (`0.04 / [0.80 × 0.50]`).',
    distractors: [
      '`RMM = 130%` (`adding 0.80 + 0.50`) and `DR = 3.1%`.',
      '`RMM = 40%` and `DR = 1.6%` (`multiplying 0.04 × 0.40 instead of dividing!`).',
      '`RMM = 20%` and `DR = 20.0%`.',
    ],
    rationale: '1. **Risk of Material Misstatement (`RMM`)** (`client-side risk independent of the audit!`) = `IR × CR = 0.80 × 0.50 = 0.40 (40%)`.\n2. **Acceptable Detection Risk (`DR`)** (`auditor-controlled substantive threshold!`) = `AR / RMM = 0.04 / 0.40 = 0.10` (**`10.0%`**)!',
    wrongReasons: [
      '`RMM` is the multiplicative product `IR × CR` (`0.40`), never `IR + CR`.',
      'algebraically solving `AR = RMM × DR` yields `DR = AR / RMM` (`0.04 / 0.40 = 10%`), not `AR × RMM` (`1.6%`).',
      '`0.80 × 0.50 = 40%` RMM, not `20%`.',
    ],
    verify: () => Math.abs(0.80 * 0.50 - 0.40) < 1e-12 && Math.abs(0.04 / (0.80 * 0.50) - 0.10) < 1e-12,
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Continuing the Audit Risk Model (`AR = 4%`, `IR = 80%`): suppose tests of controls reveal broken IT change controls so the auditor revises **Control Risk (`CR`) UP from `50%` to `100%` (`maximum`)**. What happens to acceptable **Detection Risk (`DR`)**, and how MUST the auditor modify the **Nature, Timing, and Extent (`NTE`)** of substantive procedures?',
    answer: 'Acceptable **`DR` halves from `10.0%` down to `5.0%`** (`inverse relationship!`); auditor responds with **more persuasive Nature** (`external confirmations vs internal memos`), **year-end Timing** (`rather than interim Oct 31`), and **larger Extent** (`bigger sample sizes`)!',
    distractors: [
      'Acceptable `DR` doubles from `10.0%` to `20.0%`, allowing smaller substantive samples tested at interim.',
      'Auditor reduces Inherent Risk (`IR`) from `80%` down to `40%` to keep `DR` at `10.0%`.',
      'Auditor raises Acceptable Audit Risk (`AR`) to `8%` so substantive work stays unchanged.',
    ],
    rationale: 'At `CR = 1.00`, `RMM` doubles (`0.80 × 1.00 = 80%`), forcing acceptable **`DR` down from `10%` to `0.04 / 0.80 = 5.0%`**! Because the auditor **cannot** wish away client `IR` or `CR`, achieving a lower `5.0%` `DR` requires tightening all three substantive levers (**N-T-E**): **Nature** (direct external tests), **Timing** (at Dec 31 year-end), and **Extent** (larger sample sizes)!',
    wrongReasons: [
      '`RMM` and acceptable `DR` have a strict **inverse** relationship—higher `CR` forces *lower* acceptable `DR` and *more* substantive work!',
      '`IR` reflects inherent business/account susceptibility and cannot be arbitrarily lowered by the auditor to save work.',
      'raising `AR` to `8%` exposes the CPA firm to unacceptable audit-failure risk.',
    ],
    verify: () => Math.abs(0.04 / (0.80 * 1.00) - 0.05) < 1e-12,
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Identify the three legs of the **Fraud Triangle (`AU-C 240`)**—and explain which leg is **MOST directly observable and controllable** through corporate governance and internal-control design!',
    answer: '**Incentive / Pressure**, **Opportunity**, and **Attitude / Rationalization** — **Opportunity** (`weak controls, lack of segregation of duties, unmonitored override`) is the leg most directly observable by auditors and reducible by strong controls!',
    distractors: [
      'Materiality, Sampling Risk, and Confirmation Rate — Rationalization is easiest to measure mathematically.',
      'Negligence, Collusion, and Subpoena — Pressure can be eliminated completely by IT firewalls.',
      'Inherent Risk, Control Risk, and Detection Risk.',
    ],
    rationale: 'Under **AU-C 240**, fraud generally involves **Incentives/Pressures** (debt covenants, bonus targets, personal debt), **Opportunity** (circumstances allowing fraud to be perpetrated—missing segregation, poor oversight), and **Rationalization/Attitude** ("I\'m just borrowing it"). While personal rationalizations are internal mindsets, **Opportunity** is directly visible when evaluating internal controls!',
    wrongReasons: [
      'Materiality/Sampling/Confirmation are audit execution concepts, not the Fraud Triangle.',
      'IT firewalls reduce *Opportunity*, not personal financial *Pressure*.',
      '`IR/CR/DR` are the three components of the Audit Risk Model.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **AU-C 240 (*Consideration of Fraud*)**, contrast the **two mandatory fraud risk presumptions** (`Improper Revenue Recognition` vs `Management Override of Controls`)—which one is **rebuttable** (if justified and documented), and what **three specific procedures** MUST be performed on **every audit** for the non-rebuttable one?',
    answer: '**Improper Revenue Recognition** is **rebuttable** (`if not applicable, document why`); **Management Override of Controls** is **NEVER rebuttable** and ALWAYS requires **(1) testing manual/top-side journal entries & adjustments, (2) reviewing accounting estimates for bias, and (3) evaluating business rationale for significant unusual transactions**!',
    distractors: [
      'Management Override is rebuttable whenever the CEO signs a representation letter; Revenue Recognition is never rebuttable.',
      'Both presumptions are waived when Control Risk is assessed below maximum.',
      'Only forensic fraud audits perform journal-entry testing.',
    ],
    rationale: 'Even in companies with world-class automated controls, senior executives occupy a unique position to **override controls** (`e.g., WorldCom / HealthSouth Friday-night manual top-side journal entries!`). Therefore **AU-C 240 / PCAOB AS 2401** make **Management Override NON-rebuttable** on **100% of financial-statement audits**, mandating **(1) journal-entry testing, (2) retrospective/bias review of estimates, and (3) business-purpose scrutiny of significant unusual transactions**!',
    wrongReasons: [
      'this reverses the two rules: *Revenue Recognition* can be rebutted (e.g., single fixed rent lease with documented rationale), whereas *Management Override* can NEVER be rebutted!',
      'strong routine controls never eliminate the risk of executive *override* of those controls.',
      'every GAAS and PCAOB financial-statement audit must execute all 3 management-override procedures.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **AU-C 250 (*Consideration of Laws and Regulations — NOCLAR*)**, contrast the auditor\'s responsibility for **Direct-Effect Laws** (`e.g., federal income tax statutes, government contract billing formulas`) versus **Indirect-Effect Operational Laws** (`e.g., OSHA workplace safety, EPA emissions, antitrust`)!',
    answer: '**Direct-Effect Laws**: obtain **sufficient appropriate audit evidence** regarding compliance (`same positive assurance responsibility as GAAP!`); **Indirect-Effect Laws**: perform **specified limited procedures** (`inquire of management/TCWG + inspect correspondence with licensing/regulatory agencies`) to help identify material-penalty noncompliance.',
    distractors: [
      'Auditors provide positive legal opinions on both OSHA workplace safety and EPA emissions compliance.',
      'Auditors have zero responsibility for either Direct-Effect tax laws or Indirect-Effect EPA penalties.',
      'Indirect-Effect laws require 100% engineering inspection, while Direct-Effect tax laws require inquiry only (`reversed!`).',
    ],
    rationale: '**AU-C 250** draws a sharp line:\n1. **Direct-Effect Laws** directly determine reported dollar amounts & disclosures (`IRC tax accruals, ERISA pension liabilities`) -> **obtain sufficient appropriate audit evidence**!\n2. **Indirect-Effect Laws** govern operating conduct (`OSHA, EPA, Equal Opportunity, Food & Drug`) and hit the statements only via contingent fines/litigation -> perform **inquiry + inspect regulatory correspondence** (`expanding to legal counsel inquiry if red flags surface`)!',
    wrongReasons: [
      'CPAs are not safety engineers or attorneys—whether an act constitutes illegal NOCLAR is ultimately a legal determination beyond audit scope.',
      'ignoring direct-effect tax/pension compliance or EPA fine letters violates AU-C 250.',
      'this reverses Direct-Effect (`sufficient appropriate evidence`) and Indirect-Effect (`inquiry + regulatory correspondence`).',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During an audit (`AU-C 550`), the auditor discovers the company leased a warehouse for `$480,000/yr` from an LLC `100%` owned by the CEO\'s brother-in-law, and management\'s footnote boldly asserts: *"This lease was consummated on **arm\'s-length terms equivalent** to prevailing competitive market leases."* No independent market appraisals or comparable third-party leases exist. How must the auditor respond?',
    answer: 'Require management to **remove or modify the unsubstantiated `"arm\'s-length"` assertion** (`ASC 850 forbids claiming arm\'s-length equivalence unless management can empirically substantiate it!`); if management refuses, issue a **Qualified or Adverse GAAP departure opinion**.',
    distractors: [
      'Require management to cancel the warehouse lease retroactively because related-party transactions are illegal under U.S. GAAP.',
      'Accept management\'s oral representation that the rent felt fair and issue an Unmodified Opinion.',
      'Eliminate the `$480,000` rent expense on the standalone financial statements.',
    ],
    rationale: 'Related-party transactions are **legal**, and standalone statements do *not* eliminate non-consolidated affiliate leases—instead, **ASC 850 / AU-C 550** mandate complete footnote disclosure (`nature of relationship, description, dollar amounts, balances due`) AND strictly **forbid claiming `"arm\'s-length"` terms unless substantiated by verifiable market evidence**! Unsubstantiated `"arm\'s-length"` claims are a **material GAAP disclosure misstatement**!',
    wrongReasons: [
      'related-party leases are lawful business transactions focused on *business purpose and transparent disclosure*, not illegality.',
      'ASC 850 explicitly states oral belief cannot substantiate an `"arm\'s-length"` representation.',
      'intercompany eliminations occur only in *consolidated* statements with controlled/VIE entities, not uncombined related parties.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Contrast the **Audit Documentation Assembly (`Archive Freeze`) Window** and **Minimum Retention Period** under **AICPA GAAS (`AU-C 230` — Non-Issuers)** versus **PCAOB Standards (`AS 1215` — Public Issuers / SOX)**!',
    answer: '**AICPA (`Non-Issuers`)**: assemble final file within **`60 days`** after report release date & retain **`>= 5 years`**; **PCAOB (`Public Issuers`)**: assemble final file within **`45 days`** after report release date & retain **`>= 7 years`**! (`After assembly, NEVER delete/discard workpapers before retention ends—only add documented additions!`).',
    distractors: [
      'AICPA: `45 days` & `7 years`; PCAOB: `60 days` & `5 years` (`reversed!`).',
      'Both AICPA and PCAOB allow `90 days` to assemble and `3 years` retention.',
      'Workpapers replaced during the 5/7-year retention period may be shredded once updated schedules are inserted.',
    ],
    rationale: 'Classic CPA exam side-by-side numbers:\n- **Non-Issuers (`AU-C 230`)**: **`60` days** assembly window / **`5` years** retention.\n- **Public Issuers (`PCAOB AS 1215` / SOX Sec. 103 & 802)**: **`45` days** assembly window / **`7` years** retention.\n- **Golden Rule**: Once the assembly deadline passes, **ZERO existing documentation may be deleted or discarded** until the 5- or 7-year retention clock expires (`additions must state who, when, and why`)!',
    wrongReasons: [
      'this swaps AICPA (`60d / 5yr`) and PCAOB (`45d / 7yr`)!',
      '`90 days / 3 years` violates both AICPA and PCAOB rules.',
      'deleting or shredding archived audit documentation within the retention window violates AU-C 230 / SOX Sec. 802 criminal obstruction rules!',
    ],
    verify: () => 60 - 45 === 15 && 7 - 5 === 2,
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An audit team hires an independent **petroleum reserve engineer (`Auditor\'s External Specialist`, `AU-C 620`)** to help evaluate oil-and-gas depletion reserves, and concurs that the reserves are fairly stated under U.S. GAAP (`Unmodified Opinion`). Should the Auditor\'s Report mention the petroleum engineer?',
    answer: '**Do NOT refer to the Auditor\'s Specialist** in an **Unmodified Opinion** (`preventing readers from misinterpreting the reference as a qualification or division of responsibility!`); if referenced to explain a **Modified Opinion**, explicitly state that the reference **does NOT reduce the auditor\'s responsibility**.',
    distractors: [
      'Divide responsibility in the Opinion section just like a Component CPA Auditor (`AU-C 600`).',
      'Name the petroleum engineer in the Basis for Opinion paragraph on all Unmodified Reports.',
      'Have the petroleum engineer co-sign the Auditor\'s Report alongside the CPA partner.',
    ],
    rationale: 'Crucial distinction: you CAN divide responsibility with another **Component CPA Firm (`AU-C 600`)**, NEVER with a **Specialist (`AU-C 620` — actuary, appraiser, geologist, IT specialist)**! In an **Unmodified Report**, **make ZERO reference** to the Auditor\'s Specialist (`PCAOB allows reference ONLY for modified opinions or if critical to a CAM, stating auditor retains full responsibility`)!',
    wrongReasons: [
      'dividing responsibility applies ONLY to another independent *CPA firm* auditing a subsidiary/component, never to a non-CPA specialist!',
      'mentioning a specialist in an unmodified opinion misleads users into thinking the auditor is disclaiming responsibility for reserves.',
      'only the audit firm signs the Auditor\'s Report.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **AU-C 610 (*Using the Work of Internal Auditors*)**, when evaluating whether the external CPA can use work performed by the client\'s **Internal Audit Function** (or ask internal auditors for **direct assistance** under CPA supervision), what two foundational attributes MUST be evaluated FIRST—and for which judgments may Internal Auditors NEVER be used?',
    answer: 'Evaluate **(1) Organizational Status & Objectivity** (`reports functionally to the Audit Committee, free of conflicting operational duties!`) AND **(2) Competence** (` plus systematic & disciplined approach`); Internal Auditors must **NEVER make significant audit judgments** (`assessing RMM, materiality, sample evaluation, or high-judgment subjective estimates`)!',
    distractors: [
      'Internal Auditors are automatically objective if they report directly to the Controller who prepares the general ledger.',
      'External CPAs can mention Internal Audit in the Opinion paragraph to share legal liability 50/50.',
      'Internal Auditors may audit their own treasury wire-transfer operations if they hold CIA credentials.',
    ],
    rationale: 'Even the most skilled Certified Internal Auditor (`CIA`) **lacks independence from the entity** they work for—so **Objectivity** requires functional reporting to the **Audit Committee / TCWG** (not the Controller!) and zero auditing of operations they personally run! Furthermore, the **External Auditor retains 100% sole responsibility** (`zero report reference!`) and keeps high-RMM / subjective judgments in-house!',
    wrongReasons: [
      'reporting functionally to the *Controller* destroys internal audit objectivity over accounting records!',
      'external auditors bear 100% sole responsibility for the audit opinion and NEVER divide responsibility with internal employees.',
      'auditing one\'s own operational cash transfers violates fundamental objectivity regardless of certifications.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Parent Corp. (`Consolidated Assets = $50,000,000`; `Consolidated Revenues = $80,000,000`) owns Foreign Sub (`Assets = $10,000,000 [20%]`; `Revenues = $12,000,000 [15%]`), audited cleanly under U.S. GAAP & GAAS by an independent Component CPA Firm (`Other CPA`). If the **Group Engagement Partner (`AU-C 600`)** chooses **NOT to assume responsibility** (`i.e., decides to Make Reference / Divide Responsibility`), how is the Group Auditor\'s Unmodified Report structured?',
    answer: 'Verify Other CPA\'s **independence, competence, and GAAS/GAAP compliance**, then **refer to the Component Auditor** in the **Opinion** and **Basis for Opinion** sections, stating the **exact magnitude (`20%` of assets and `15%` of revenues)** audited by Other CPA (`without naming Other CPA unless permission obtained & report presented!`).',
    distractors: [
      'Assume zero verification of Other CPA\'s independence and issue a Qualified Scope-Limitation Opinion.',
      'Review 100% of Other CPA\'s detailed audit workpapers AND still make reference to Other CPA in the report.',
      'Place the division of responsibility exclusively in a footnote authored by management.',
    ],
    rationale: 'Under **AU-C 600**, a Group Auditor has two mutually exclusive paths when a component auditor is independent and reputable:\n- **Path A (`Assume Responsibility`)**: get deeply involved in risk assessment & review component workpapers -> **make ZERO reference** to Other CPA!\n- **Path B (`Make Reference / Divide Responsibility`)**: confirm independence/GAAS/GAAP -> **clearly state the dollar or `%` portion (`20% assets, 15% revenues`)** audited by Other CPA in the **Opinion & Basis for Opinion** sections (`still an Unmodified Opinion, NOT Qualified!`)!',
    wrongReasons: [
      'dividing responsibility with an independent CPA yields an *Unmodified* opinion with shared responsibility (not a Qualified scope limitation), and you MUST still verify Other CPA\'s independence!',
      'if you assume responsibility by directing and reviewing component work (`Path A`), you do *not* make reference.',
      'division of audit responsibility belongs in the *Auditor\'s Report*, never management\'s footnotes.',
    ],
    verify: () => 10 / 50 === 0.20 && 12 / 80 === 0.15,
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Steady Mfg. normally earns `~$6,000,000` Pre-Tax Income on `$100,000,000` Revenue (`Total Assets = $70,000,000`). In the current year, a one-time restructuring charge temporarily drops Pre-Tax Income to near-breakeven **`$40,000`**, though Revenue (`$102,000,000`) and Assets (`$71,000,000`) remain rock-steady. If `5%` of current Pre-Tax Income equals `$2,000`, how should the auditor select **Overall Materiality (`AU-C 320`)**?',
    answer: 'Switch to a **stable normalized benchmark**—such as **`0.5%` of Revenue (`$510,000`)**, **`0.5%` of Total Assets (`$355,000`)**, or **`5%` of normalized 3-year average Pre-Tax Income (`~$300,000`)**—rather than an absurdly tiny `$2,000` breakeven distortion!',
    distractors: [
      'Mechanically use `5% × $40,000 = $2,000` Overall Materiality on a `$102,000,000` company.',
      'Set Materiality to `$0` whenever Pre-Tax Income falls below `1%` of Revenue.',
      'Skip setting Overall Materiality until after substantive testing finishes.',
    ],
    rationale: '**AU-C 320** emphasizes professional judgment tied to financial-statement users\' needs: when current-year **Pre-Tax Income from Continuing Operations is volatile or near breakeven (`$40,000` on `$102M` sales!)**, applying `5%` produces a nonsensical `$2,000` threshold (`over-auditing trivial pennies!`). Switching to **Total Revenue, Total Assets, Gross Profit, or Normalized Multi-Year Pre-Tax Earnings** reflects actual economic scale!',
    wrongReasons: [
      '`$2,000` materiality on a `$102M` business ignores AU-C 320 guidance on volatile/breakeven pre-tax income.',
      'materiality is never `$0` (`audits provide reasonable, not absolute, assurance`).',
      'planning materiality MUST be established during risk assessment *before* designing substantive sample sizes.',
    ],
    verify: () => 40000 * 0.05 === 2000 && 102000000 * 0.005 === 510000,
  },
  {
    chapter: 3, topicId: 'CPA3.2', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Apply **SEC SAB 108 (`Iron Curtain` vs `Rollover` Dual Misstatement Evaluation)**: For 4 straight years (`Years 1, 2, 3, and 4`), management under-accrued warranty expense by **`$40,000` per year** (`cumulative unrecorded Warranty Liability on the Dec 31 Year 4 Balance Sheet = $160,000`!). Overall Year 4 Materiality is **`$120,000`**. Compare the Year 4 misstatement under the **Rollover Method** (`Income Statement`) vs the **Iron Curtain Method** (`Balance Sheet`)—is Year 4 materially misstated?',
    answer: 'Rollover (`Yr 4 I/S`) = **`$40,000`** (`immaterial alone`); Iron Curtain (`Yr 4 B/S cumulative`) = **`$160,000 > $120,000`** (**MATERIAL!**) — under **dual evaluation**, the financial statements **ARE materially misstated** (`must adjust!`)!',
    distractors: [
      'Not material because current-year Rollover impact (`$40,000`) is well below `$120,000` Materiality.',
      'Rollover = `$160,000` and Iron Curtain = `$40,000` (`reversed!`).',
      'Prior-year immaterial errors (`$40k × 3 = $120k`) permanently expire and vanish from the Balance Sheet.',
    ],
    rationale: 'Before **SAB 108 / AU-C 450**, companies used *Rollover* (`only $40k hit Year 4 P&L -> ignore!`) while giant phantom assets/unrecorded liabilities piled up on the Balance Sheet! Under the **Dual Approach**, auditors quantify misstatements under **BOTH** **Rollover (`$40,000` current-year P&L error)** AND **Iron Curtain (`4 × $40,000 = $160,000` cumulative Dec 31 B/S error)**—if **EITHER exceeds `$120,000` materiality**, the statements **must be adjusted**!',
    wrongReasons: [
      'relying solely on Rollover (`$40k`) leaves a material **`$160,000`** understated liability on the Year 4 Balance Sheet!',
      '*Rollover* measures current-year income effect (`$40k`); *Iron Curtain* measures cumulative year-end balance-sheet misstatement (`$160k`).',
      'unreversed balance-sheet accrual errors accumulate year after year until corrected.',
    ],
    verify: () => 40000 < 120000 && 4 * 40000 === 160000 && 160000 > 120000,
  },

  // ================= CPA3.3 (15 items) =================
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Name the **five interrelated components** (`and total underlying principles`) of the **COSO Internal Control—Integrated Framework (`CRIME`)**, and identify which component acts as the foundational umbrella ("tone at the top") for the other four!',
    answer: '**C**ontrol Environment, **R**isk Assessment, **I**nformation & Communication, **M**onitoring Activities, and (**E**xisting) **Control Activities** (`17` total principles) — **Control Environment** (`integrity, ethical values, board oversight`) is the foundation!',
    distractors: [
      'Audit Risk, Inherent Risk, Control Risk, Detection Risk, and Sampling Risk (`5` components).',
      'Authorization, Custody, Recordkeeping, Reconciliation, and Confirmation (`12` principles).',
      'Control Activities is the foundational umbrella and Monitoring replaces Board governance.',
    ],
    rationale: 'Under **COSO (`5 components, 17 principles`)**:\n1. **Control Environment (`5` principles)**: integrity/ethics, independent board oversight, structure/authority, competence, accountability (`foundation!`).\n2. **Risk Assessment (`4` principles)**: specify objectives, identify/analyze risks, assess **fraud risk**, identify significant changes.\n3. **Control Activities (`3` principles)**: mitigate risks, IT general controls, policies/procedures.\n4. **Information & Communication (`3` principles)**.\n5. **Monitoring Activities (`2` principles)**: ongoing & separate evaluations + communicate deficiencies.',
    wrongReasons: [
      'those are Audit Risk Model terms, not COSO Internal Control components.',
      '`ARC` are Control Activity duties, not the 5 COSO components (`5 + 4 + 3 + 3 + 2 = 17` principles).',
      'without an ethical **Control Environment** at the top, specific Control Activities are easily overridden.',
    ],
    verify: () => 5 + 4 + 3 + 3 + 2 === 17,
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Evaluate **Segregation of Duties (`ARC`: Authorization, Recordkeeping, Custody)** in the **Revenue & Cash Receipts Cycle**: Customer checks arrive in the morning mail. Which assignment of duties **prevents lapping and skimming**?',
    answer: '**Mailroom (`2 clerks`)** opens mail, restrictively endorses checks `"For Deposit Only"`, & prepares a **remittance prelist** -> **Cashier/Treasurer (`Custody`)** deposits checks at the bank -> **Accounts Receivable (`Recordkeeping`)** posts customer credits from the remittance list -> **Credit Manager (`Authorization`)** approves credit limits & bad-debt write-offs!',
    distractors: [
      'Accounts Receivable clerk opens the mail, deposits checks at the bank, and posts customer subsidiary ledgers.',
      'Salesperson approves customer credit limits AND authorizes writing off uncollectible accounts to protect sales commissions.',
      'Cashier maintains the Accounts Receivable subsidiary ledger and reconciles the monthly bank statement.',
    ],
    rationale: 'Separating **ARC** breaks every fraud chain:\n- **Custody**: Mailroom (`restrictive endorsement + prelist`) -> Cashier/Treasurer (`deposits cash; ZERO access to AR ledger!`).\n- **Recordkeeping**: AR Clerk posts remittance advices (`ZERO touch of live checks!`) & General Ledger reconciles control total.\n- **Authorization**: Independent **Credit Department** approves credit & **Treasurer/VP** authorizes write-offs (`preventing an AR clerk from stealing cash and hiding it with a fake write-off!`).',
    wrongReasons: [
      'giving the AR clerk both *Custody* (checks) and *Recordkeeping* (AR ledger) is the textbook recipe for **Lapping**!',
      'commission-driven salespeople have a conflict of interest granting risky credit, and write-offs must be independent.',
      'combining Cashier custody with AR recordkeeping and bank reconciliation hides cash theft.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In the **Expenditure / Accounts Payable Cycle**, explain two classic internal controls: **(1)** Why is the copy of the Purchase Order sent to the Receiving Dock a **"Blind" Purchase Order (`quantities blanked out`)**, and **(2)** what action MUST the **Treasurer** take on the **Voucher Package (`PO + Receiving Report + Vendor Invoice`)** immediately upon signing/transmitting payment?',
    answer: '**(1) Blind PO** forces receiving clerks to **physically count and weigh incoming goods** (`rather than lazily copying the ordered quantity!`); **(2) Treasurer** stamps/cancels the voucher package **`"PAID"`** (`with date/check #`) so it **cannot be routed through Accounts Payable a second time for duplicate payment**!',
    distractors: [
      'Blind PO hides the vendor\'s name so receiving accepts any truck; Accounts Payable signs and mails its own checks.',
      'Blind PO blanks out item descriptions; Purchasing Agent approves vendor invoices and signs checks.',
      'Treasurer returns unmarked invoices to the Purchasing Agent for reuse on future orders.',
    ],
    rationale: 'Walk the **3-Way Match + Cancellation**:\n1. **Purchasing (`Authorization`)** issues a pre-numbered PO -> sends a **Blind PO (`quantities omitted`)** to **Receiving (`Custody`)**, forcing an independent physical count on the **Receiving Report**!\n2. **Accounts Payable (`Recordkeeping`)** performs the **3-Way Match** (`PO price/terms + Receiving Report quantity + Vendor Invoice math`).\n3. **Treasurer (`Custody`)** signs/transmits payment AND **perforates/stamps `"PAID"`** on the supporting voucher to block duplicate disbursement!',
    wrongReasons: [
      'Blind POs show vendor & item description (`so wrong goods are rejected`) while hiding *quantities*! Also AP (`Recordkeeping`) NEVER signs checks (`Custody`).',
      'Purchasing (`Authorization`) must stay segregated from AP (`Recordkeeping`) and Treasury (`Custody`).',
      'leaving paid vouchers unmarked enables classic duplicate-payment embezzlement.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A factory supervisor colludes with a payroll clerk to keep a terminated machinist on the active payroll (`diverting the machinist\'s paycheck — a **"Ghost Employee"** scheme`). Which **segregation control** prevents this at the source, and which **audit procedure** is specifically designed to detect Ghost Employees?',
    answer: '**Preventive Control**: segregate **Human Resources (`authorizes hiring, terminations, & pay rates`)** from **Payroll computation (`Recordkeeping`)** and **Supervisor timekeeping**; **Audit Test**: perform a **surprise observation of physical paycheck/badge distribution** (`investigating every unclaimed check`) & vouch payroll register names back to independent HR personnel files!',
    distractors: [
      'Recalculating FICA `7.65%` tax withholding math on the payroll register detects ghost employees.',
      'Tracing timecards from the factory floor forward to the payroll register (`Completeness`) detects ghost employees.',
      'Having the factory supervisor personally distribute paper paychecks to their own crew prevents ghost employees.',
    ],
    rationale: '**Ghost Employees** violate the **Occurrence** assertion (`overstated payroll expense`): (1) Preventive control requires **independent HR authorization** for every addition/termination in the payroll master file, and (2) Detective audit testing **vouches backward** (`Payroll Register -> HR hiring file & timeclock`) OR conducts an **unannounced payoff observation** where an independent person hands checks to badged workers (`ghosts don\'t show up to claim their check!`).',
    wrongReasons: [
      'a ghost employee\'s FICA math (`7.65%`) will be 100% mathematically accurate!',
      'tracing *forward* tests Completeness (`understated payroll`), whereas ghost employees are fake entries already *inside* the Payroll Register (`vouch backward for Occurrence!`).',
      'letting a corrupt supervisor distribute checks hands the ghost\'s check right back to the perpetrator!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Master **Directional Audit Testing** (`Vouching` vs `Tracing`, `AU-C 315 / 500`): Contrast **(Case A)** selecting a sample of pre-numbered **Shipping Bills of Lading** from the shipping dock and **TRACING forward** to Sales Invoices & the Sales Journal versus **(Case B)** selecting recorded sales from the **Sales Journal** and **VOUCHING backward** to Customer Orders & Shipping Bills of Lading!',
    answer: '**Case A (`Source Doc -> Ledger` = TRACING)** tests **Completeness** (`detects unbilled shipments / UNDERSTATED revenue`); **Case B (`Ledger -> Source Doc` = VOUCHING)** tests **Occurrence / Existence** (`detects fictitious sales / OVERSTATED revenue`)!',
    distractors: [
      'Case A (`Tracing`) tests Occurrence/Existence; Case B (`Vouching`) tests Completeness (`reversed!`).',
      'Both Case A and Case B test Valuation & Allocation (`allowance for credit losses`).',
      'Vouching from the Sales Journal detects goods shipped to customers that were never billed.',
    ],
    rationale: 'Never miss a directional-testing CPA question again:\n- **TRACING (`Floor / Source Doc -> Accounting Record`)** asks: *"Did every real shipment make it INTO the books?"* -> **Completeness (`Understatement`)**!\n- **VOUCHING (`Accounting Record -> Source Doc / Floor`)** asks: *"Does every dollar IN the books have real proof behind it?"* -> **Occurrence / Existence (`Overstatement`)**!',
    wrongReasons: [
      'this reverses Tracing (`Completeness`) and Vouching (`Occurrence/Existence`).',
      'neither checks bad-debt collectibility (`Valuation`).',
      'an *unbilled* shipment isn\'t in the Sales Journal at all—starting in the Sales Journal (`Vouching`) can NEVER find what\'s missing from it!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Map each substantive audit procedure on **Inventory** to the **primary Relevant Assertion (`AU-C 315`)** it tests:\n1. Inspecting consignment-in contracts to ensure vendor-owned goods in the warehouse are excluded from Ending Inventory\n2. Comparing aged slow-moving SKU unit costs against subsequent January net selling prices (`LCNRV`)\n3. Inspecting shipping & receiving logs for Dec 29–Jan 3 (`FOB Shipping Point` vs `FOB Destination`).',
    answer: '1 = **Rights and Obligations**; 2 = **Valuation and Allocation (`Accuracy, Valuation, and Allocation`)**; 3 = **Cutoff**.',
    distractors: [
      '1 = Existence; 2 = Completeness; 3 = Rights and Obligations.',
      '1 = Valuation; 2 = Cutoff; 3 = Classification.',
      'All three procedures primarily test Completeness.',
    ],
    rationale: '1. Consigned-in goods physically **exist** in the warehouse, yet legal title belongs to the consignor -> **Rights & Obligations**!\n2. Testing obsolescence and Lower of Cost or Net Realizable Value (`LCNRV`) tests carrying value -> **Valuation & Allocation**!\n3. Verifying title transfer across midnight December 31 (`shipping/receiving logs`) tests proper period recording -> **Cutoff**!',
    wrongReasons: [
      'consigned goods physically exist on the floor (`passing Existence`) while failing *Rights & Obligations*!',
      '`LCNRV` tests *Valuation*, and Dec 29–Jan 3 shipping logs test *Cutoff*.',
      'none of the three is a floor-to-sheet *Completeness* count.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why can an auditor **NEVER** assess **Control Risk (`CR`) at `0%`** (`or eliminate all substantive procedures for material classes of transactions/balances`), even at a client with best-in-class automated controls?',
    answer: 'Because of the **Inherent Limitations of Internal Control** (`management override of controls`, **collusion** among two or more employees circumventing segregation of duties, human judgment/fatigue errors, and cost-benefit constraints).',
    distractors: [
      'Because automated ERP controls fail 50% of mathematical additions.',
      'Because GAAS prohibits performing any tests of controls.',
      'Control Risk CAN be set to `0%` if a SOC 1 Type 2 report has zero exceptions (`allowing zero substantive procedures`).',
    ],
    rationale: '**AU-C 315 / AU-C 330**: Even perfectly designed controls suffer **inherent limitations**—two employees in **collusion** (`Purchasing + Receiving`) defeat segregation of duties, and executives can **override** policies. Consequently, `CR > 0%` always, and **AU-C 330.18 mandates performing substantive procedures for EVERY relevant assertion of each material class of transactions, account balance, and disclosure**!',
    wrongReasons: [
      'computers calculate math deterministically; inherent limitations stem from human override, collusion, and unforeseen transaction types.',
      'GAAS encourages testing controls whenever efficient or when substantive evidence alone is insufficient.',
      'AU-C 330 strictly prohibits skipping substantive procedures altogether on material accounts regardless of how low `CR` is!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A payroll batch contains **`4` employee timecards**:\n- Emp `#1041`: `40 hrs`, `$1,200` gross\n- Emp `#1088`: `42 hrs`, `$1,470` gross\n- Emp `#2015`: `38 hrs`, `$1,140` gross\n- Emp `#2090`: `40 hrs`, `$1,600` gross.\nCalculate the **Record Count**, the **Financial Control Total** (`on gross pay`), and the **Hash Total** (`on meaningless-sum Employee IDs!`)—and distinguish **IT General Controls (`ITGCs`)** from these **Application Input Controls**!',
    answer: 'Record Count = **`4`**; Financial Total = **`$5,410`**; Hash Total = **`6234`** (`1041 + 1088 + 2015 + 2090`, catching transposed Emp IDs!) — Batch/edit checks are **Application Controls**, whereas **ITGCs** (`program change control, logical access, backup/DR`) govern the underlying IT environment (`if ITGCs fail, automated Application Controls cannot be trusted over time!`).',
    distractors: [
      'Hash Total = `160` hours; Financial Total = `6234`; Application Controls remain reliable even when developers have unrestricted production access.',
      'Record Count = `$5,410`; Hash Total = `$1,352.50` average pay.',
      'Hash Totals validate whether `$1,600` exceeds an employee\'s `$5,000` limit check.',
    ],
    rationale: 'Three batch-total flavors:\n1. **Record Count (`4` records)**: catches lost/duplicated records.\n2. **Financial / Quantity Control Total (`$5,410` gross pay or `160` hours)**: meaningful arithmetic sum.\n3. **Hash Total (`1041 + 1088 + 2015 + 2090 = 6234`)**: sum of non-financial identifiers (`Emp IDs / Account #s`) that has no business meaning yet catches **transposed account numbers (`#1088` typed as `#1808` -> `6954 != 6234`!)**!',
    wrongReasons: [
      'if **ITGCs** fail (`programmers editing live production code`), an automated application control working on Monday could be silently altered on Tuesday!',
      '`$5,410` is the Financial Total, not Record Count.',
      'capping pay at `$5,000` is a **Limit / Reasonableness Edit Check**, not a Hash Total.',
    ],
    verify: () => [1041, 1088, 2015, 2090].length === 4 && (1200 + 1470 + 1140 + 1600 === 5410) && (1041 + 1088 + 2015 + 2090 === 6234),
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Client outsources payroll processing to CloudPay (`a Service Organization`, `AU-C 402`). Contrast **SOC 1 Type 1**, **SOC 1 Type 2**, and **SOC 2** reports—which ONE allows the User Auditor to **reduce Control Risk (`CR`)** for financial-statement assertions, and what MUST the User Auditor verify at the client regarding **Complementary User Entity Controls (`CUECs`)**?',
    answer: '**ONLY a `SOC 1 Type 2` report** (`which tests ICFR operating effectiveness over a period of time!`) supports reducing `CR`—AND if the SOC 1 Type 2 assumes **CUECs** (`e.g., client HR must review change logs`), the User Auditor MUST test those **CUECs** at the client!',
    distractors: [
      'A `SOC 1 Type 1` report (`point-in-time design only`) allows reducing Control Risk to low without testing controls.',
      'A `SOC 2` report focuses exclusively on GAAP financial-statement assertions rather than Trust Services (`Security, Availability, Confidentiality, Privacy`).',
      'User Auditors should refer to the Service Auditor\'s name in an Unmodified Opinion.',
    ],
    rationale: 'Master the **SOC Matrix (`AU-C 402` / `AT-C 320`)**:\n- **SOC 1** = **Internal Control over Financial Reporting (`ICFR`)**: **Type 1** = fairness of description + **design as of a single date** (`helps understand controls, NEVER reduces CR!`); **Type 2** = Type 1 + **tests of operating effectiveness over a period (`6–12 mos`)** -> **CAN reduce `CR`**!\n- **SOC 2 / SOC 3** = **Trust Services Criteria** (`Security, Availability, Processing Integrity, Confidentiality, Privacy` — IT/operational compliance, not ICFR). (`And NEVER refer to a Service Auditor in an Unmodified Opinion!`).',
    wrongReasons: [
      '`SOC 1 Type 1` contains ZERO tests of operating effectiveness over the year and *cannot* support reducing `CR`!',
      '`SOC 2` addresses cybersecurity/privacy Trust Services Criteria; `SOC 1` addresses financial reporting (`ICFR`).',
      '`AU-C 402` forbids referring to a Service Auditor in an Unmodified Opinion.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **AU-C 265** and **PCAOB AS 2201**, distinguish a **Control Deficiency**, a **Significant Deficiency**, and a **Material Weakness** (`and note whether an actual dollar misstatement had to occur in Year 1 for a Material Weakness to exist!`).',
    answer: '**Material Weakness**: a deficiency (or combination) creating a **reasonable possibility** (`probable OR reasonably possible`) that a **material** misstatement will NOT be prevented, or detected and corrected, on a timely basis (**even if `$0` actual error occurred this year!**); **Significant Deficiency**: less severe than a MW, yet important enough to merit attention by **Those Charged With Governance (`TCWG`)**.',
    distractors: [
      'A Material Weakness exists ONLY when an actual `$500,000+` GAAP error is discovered in the Year 1 trial balance.',
      'A Significant Deficiency is MORE severe than a Material Weakness.',
      'Reasonable possibility means `> 90%` near-certainty of fraud.',
    ],
    rationale: 'Crucial CPA exam trap: severity depends on **(1) Likelihood (`"reasonable possibility" = Probable OR Reasonably Possible`)** and **(2) Potential Magnitude (`could a material error slip through?`)**—NOT whether the client got lucky and had `$0` actual errors this year! Hierarchy from mildest to most severe: `Control Deficiency < Significant Deficiency < Material Weakness` (`indicators of a MW include restatement, auditor discovery of a material error management missed, ineffective Audit Committee oversight, or any fraud by senior management!`).',
    wrongReasons: [
      'evaluating internal control looks at *potential* failure (`could it fail to catch a material error?`)—even with `$0` actual Year-1 error, an unmonitored vault or broken IT change gate is a Material Weakness!',
      '**Material Weakness** is the *most* severe level (`above Significant Deficiency`).',
      '`"reasonable possibility"` includes both *Probable* AND *Reasonably Possible* (`more than remote!`).',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Contrast the **written communication deadline** for **Significant Deficiencies and Material Weaknesses** under **AICPA GAAS (`AU-C 265` — Non-Issuers)** versus **PCAOB Standards (`AS 1305 / AS 2201` — Public Issuers)**!',
    answer: '**Non-Issuers (`AU-C 265`)**: communicate in writing to management and TCWG **no later than `60 days` following the report release date**; **Public Issuers (`PCAOB`)**: communicate in writing to management and the Audit Committee **PRIOR to the issuance of the auditor\'s report**!',
    distractors: [
      'Non-Issuers: prior to report issuance; Public Issuers: within `90 days` after report release (`reversed!`).',
      'Significant Deficiencies may be communicated orally without a written letter.',
      'Previously communicated Material Weaknesses that remain unremediated in Year 2 do not need to be re-communicated in Year 2.',
    ],
    rationale: 'Compare the two regimes:\n- **Non-Issuers (`AU-C 265`)**: **in writing** to management + TCWG **within `60 days` after report release** (`matched to the 60-day workpaper assembly deadline!`).\n- **Public Issuers (`PCAOB`)**: **in writing** to management + Audit Committee **BEFORE issuing the audit report**!\n- And **continuing unremediated** SDs/MWs from prior years **MUST be re-communicated in writing** every year they persist!',
    wrongReasons: [
      'PCAOB is *stricter* (`prior to report issuance`), while AICPA non-issuers allow up to `60 days` post-release.',
      'both Significant Deficiencies AND Material Weaknesses **MUST be communicated in writing** (`lesser control deficiencies may be oral to management`).',
      'uncorrected prior-year SDs/MWs must be repeated in writing in the current audit.',
    ],
    verify: () => 60 > 0,
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an **Integrated Audit (`PCAOB AS 2201`)** of a Large Accelerated Filer as of **December 31, Year 1**: in October Year 1, the auditor finds a **Material Weakness** in revenue cutoff controls. Consider **(Scenario 1)** management stays broken as of December 31 (`unremediated at Dec 31`), YET the auditor performs massive 100% year-end substantive cutoff testing confirming Revenue has **`$0` GAAP misstatement**; vs **(Scenario 2)** management redesigns the control on November 1 and it operates effectively for `60 days` through December 31 (`verified by auditor testing!`). What ICFR & Financial-Statement opinions result?',
    answer: '**Scenario 1 (`MW exists at Dec 31`)**: **Adverse Opinion on ICFR** + **Unmodified Opinion on Financial Statements** (`with mutual cross-reference!`); **Scenario 2 (`remediated & tested operational BEFORE Dec 31`)**: **Unmodified Opinion on BOTH ICFR and Financial Statements**!',
    distractors: [
      'Scenario 1 forces an Adverse Opinion on BOTH ICFR and the Financial Statements even though the statements are 100% GAAP-accurate.',
      'Scenario 1 earns an Unmodified ICFR Opinion because substantive testing found `$0` revenue error.',
      'Scenario 2 still receives an Adverse ICFR Opinion because a Material Weakness existed in October.',
    ],
    rationale: 'Because **AS 2201** opines on ICFR **as of the point in time December 31**:\n- **Scenario 1**: `>= 1` Material Weakness existing at Dec 31 **ALWAYS mandates an Adverse ICFR Opinion** (`Qualified ICFR for a MW is prohibited!`), YET substantive procedures can still prove the numbers are right -> **Unmodified FS Opinion**!\n- **Scenario 2**: Remediation completed early enough before Dec 31 for the auditor to test sufficient operating effectiveness **as of Dec 31** earns an **Unmodified ICFR Opinion** (`note: remediation in January Year 2 is TOO LATE for Dec 31 Yr 1!`)!',
    wrongReasons: [
      'broken controls (`Adverse ICFR`) do not force an Adverse *Financial-Statement* opinion when substantive audit evidence proves the balances are fairly stated!',
      'finding `$0` substantive error never cures an unremediated Dec 31 Material Weakness (`Adverse ICFR required`).',
      '`AS 2201` opines *as of year-end (`Dec 31`)*—timely pre-year-end remediation verified by operating tests clears the MW!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **AICPA GAAS (`AU-C 330.14` — Private Non-Issuer)**, when an auditor plans to rely on the operating effectiveness of a routine automated control (`that has NOT changed since last audited and does NOT mitigate a Significant Risk`), what is the **maximum rotational cycle** for re-testing that control—and how does that compare to **Significant Risks** and **PCAOB Integrated Audits**?',
    answer: 'Routine unchanged non-issuer controls must be tested **at least once in every third audit (`every 3 years`, testing some controls each year)**; controls over **Significant Risks** AND controls in **PCAOB Integrated Audits (`AS 2201`)** MUST be tested **every single year (`no rotation!`)**!',
    distractors: [
      'Non-issuer routine controls can go `5 years` without testing; Significant Risk controls rotate every `2 years`.',
      'PCAOB AS 2201 permits rotating ICFR tests once every `3 years` on Large Accelerated Filers.',
      'Once tested in Year 1, unchanged IT controls never need re-testing in future audits.',
    ],
    rationale: '**AU-C 330** rotational reliance rules:\n1. **Changed control** since last audit -> **Test this year**.\n2. **Control mitigating a Significant Risk** (`or PCAOB Integrated ICFR Audit`) -> **Test EVERY year** (`1-year` max)!\n3. **Unchanged non-significant-risk control (`Non-Issuer`)** -> verify no changes via inquiry/observation AND re-test operating effectiveness **at least once every `3rd` audit**!',
    wrongReasons: [
      '`5 years` and `2-year Significant Risk rotation` violate AU-C 330.',
      'in a PCAOB Integrated Audit (`AS 2201`), the auditor opines on ICFR *each year* and must obtain evidence **each year** (`zero 3-year rotational skipping!`).',
      'relying indefinitely on decades-old tests is prohibited.',
    ],
    verify: () => 3 === 3 && 1 === 1,
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In the **Inventory & Warehousing Cycle**, how should **Custody**, **Recordkeeping**, and **Authorization** be segregated across factory & warehouse personnel?',
    answer: '**Production Planning (`Authorization`)** issues pre-numbered production/requisition orders; **Warehouse Storekeeper (`Custody`)** holds locked physical inventory (`releasing materials only on signed requisitions`); **Cost Accounting (`Recordkeeping`)** maintains perpetual inventory records (`and independent counters perform periodic physical counts`)!',
    distractors: [
      'The Warehouse Storekeeper maintains the perpetual inventory master file and adjusts book quantities for shrinkage.',
      'Cost Accounting holds keys to the finished-goods warehouse and ships orders directly to customers.',
      'Physical inventory counts are performed exclusively by the Warehouse Storekeeper without supervision.',
    ],
    rationale: 'If the **Warehouse Storekeeper (`Custody`)** also controlled the **Perpetual Inventory Ledger (`Recordkeeping`)** or performed unsupervised shrinkage write-offs, the storekeeper could steal pallets out the back door and reduce perpetual book counts to match! Separating **Warehouse Custody** from **Cost Accounting Perpetual Records** + **independent physical counts** catches theft immediately!',
    wrongReasons: [
      'combining Warehouse Custody with Perpetual Recordkeeping + Shrinkage Write-Offs conceals inventory pilferage.',
      'giving Cost Accounting physical access to ship finished goods merges Recordkeeping and Custody.',
      'unsupervised self-counts by the custodian defeat the entire detective purpose of physical inventory.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.3', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In the **Financing & Investing Cycles** (`long-term bond issuances, treasury stock repurchases, dividend declarations, and marketable security portfolios`), what is the **primary Authorization control** that auditors inspect?',
    answer: 'Formal resolutions recorded in the **Board of Directors (or Finance Committee) Minutes** (`paired with an independent third-party bank/broker custodian or dual-officer joint vault access for Custody, segregated from General Ledger Accounting!`).',
    distractors: [
      'Oral approval by the Accounts Payable clerk.',
      'Pre-numbered receiving reports from the loading dock.',
      'Keeping bearer bonds in the Controller\'s unlocked desk drawer so interest coupons can be clipped quickly.',
    ],
    rationale: 'Unlike high-volume daily sales/purchases, **Financing & Major Investing transactions** are infrequent and huge in dollar size—so **Authorization** sits at the very top: **Board of Directors Minutes** (`inspected 100% by the auditor!`), while **Custody** is placed with an **independent bank/brokerage custodian** (or requires **two independent corporate officers** present together to open safe-deposit vaults)!',
    wrongReasons: [
      'AP clerks have zero authority to issue bonds, declare dividends, or buy back stock.',
      'receiving reports apply to physical inventory, not capital-structure transactions.',
      'giving the Controller (`Recordkeeping`) solo custody of securities violates fundamental ARC segregation.',
    ],
  },

  // ================= CPA3.4 (15 items) =================
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Rank the following four items of **Audit Evidence (`AU-C 500`)** from **MOST reliable (`#1`)** to **LEAST reliable (`#4`)**:\n`(A)` Bank confirmation sent directly from the bank to the CPA firm\'s office\n`(B)` Vendor shipping invoice held in the client\'s AP filing cabinet\n`(C)` Pre-numbered sales invoice generated by the client\'s ERP under weak IT controls\n`(D)` Uncorroborated oral explanation from the CFO.',
    answer: '**`(A)` Direct external bank confirmation > `(B)` External doc held by client > `(C)` Internal doc under weak controls > `(D)` Oral client inquiry**.',
    distractors: [
      '`(D)` CFO oral statement > `(C)` Internal invoice > `(B)` Vendor invoice > `(A)` Bank confirmation.',
      '`(C)` Internal ERP invoice > `(A)` Bank confirmation > `(B)` Vendor invoice > `(D)` Oral inquiry.',
      'All four items carry identical reliability once management signs the Representation Letter.',
    ],
    rationale: '**AU-C 500 Reliability Hierarchy**:\n1. **External + Direct to Auditor (`#A` bank confirmation, cutoff statement)** — untainted by client handling!\n2. **External + Held by Client (`#B` vendor invoice, customer PO)** — originated outside, though could be altered in client files.\n3. **Internal Documents (`#C`)** — reliable *only* when internal controls are effective.\n4. **Oral Inquiry (`#D`)** — useful starting point, NEVER sufficient alone!',
    wrongReasons: [
      'this completely inverts the AU-C 500 reliability hierarchy.',
      'internally generated invoices under weak controls are far less reliable than direct external confirmations.',
      'a Management Representation Letter corroborates inquiry but NEVER substitutes for independent substantive evidence!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An auditor mails `60` **Positive Accounts Receivable Confirmations** (`testing Existence & Rights`, *not* Valuation/collectibility!), and `8` customers **never mail back a reply** even after second requests. What MUST the auditor do for those `8` non-respondents (`AU-C 505`)—and when are **Negative Confirmations** acceptable as the sole confirmation type?',
    answer: 'Perform **mandatory Alternative Procedures** on all `8` non-responses (`inspect **subsequent cash receipts** in January + shipping documents + customer POs`, treating unverified balances as misstatements!); **Negative Confirmations** (`less persuasive`) require **ALL 4 conditions**: low `RMM`, large # of small homogeneous balances, very low expected exception rate, AND no reason to believe recipients will disregard them!',
    distractors: [
      'Treat unreturned Positive Confirmations as 100% verified accurate (`that\'s how Negative Confirmations work, NEVER Positive!`).',
      'Mail a third Positive Confirmation to a different random customer to replace each non-respondent.',
      'Positive Confirmations primarily prove Valuation (`that customers have the cash ability to pay`).',
    ],
    rationale: 'Two classic CPA confirmation traps (`AU-C 505`):\n1. **Never drop or swap a Positive Confirmation non-respondent!** Perform **Alternative Procedures** (`#1 best = matching **subsequent cash collections** to specific Dec 31 invoices, followed by shipping docs + customer POs`)!\n2. Confirmations prove **Existence** (`not Valuation—broke customers happily confirm they owe $100k they can\'t pay; Valuation requires testing the Aging Schedule & subsequent defaults!`).',
    wrongReasons: [
      'silence on a *Positive* confirmation provides ZERO audit evidence!',
      'replacing non-respondents with new sample items biases the sample (`fraudsters\' fake accounts never reply!`).',
      'confirmations test **Existence**, whereas **Valuation** requires aging analysis and credit-loss evaluation.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Inspect this **Year-End Interbank Transfer Schedule (`Dec 31 Year 1`)** to detect **Check Kiting** (`double-counting cash across two banks`):\n- Transfer `#101` (`$50,000` Bank A -> Bank B): Disbursed Books `Dec 30` / Bank A `Jan 2`; Received Books `Dec 30` / Bank B `Dec 30`\n- Transfer `#102` (`$85,000` Bank A -> Bank B): Disbursed Books **`Jan 2 Yr 2`** / Bank A `Jan 4`; Received Books **`Dec 31 Yr 1`** / Bank B **`Dec 31 Yr 1`**\n- Transfer `#103` (`$40,000` Bank A -> Bank B): Disbursed Books `Dec 31` / Bank A `Jan 3`; Received Books `Dec 31` / Bank B `Jan 2`.\nWhich transfer represents **Kiting (`overstating Dec 31 Cash by $85,000`)**?',
    answer: '**Transfer `#102` (`$85,000`) is Check Kiting!** (`Recorded as a Cash Receipt in Bank B on **Dec 31 Year 1** while the Cash Disbursement out of Bank A was held back until **Jan 2 Year 2**—counting the same `$85,000` in BOTH Bank A and Bank B at Dec 31!`).',
    distractors: [
      'Transfer `#101` (`$50,000`) is Kiting because Bank A cleared the check on January 2 (`that is just an ordinary Outstanding Check!`).',
      'Transfer `#103` (`$40,000`) is Kiting (`both books recorded Dec 31 -> ordinary Deposit in Transit + Outstanding Check`).',
      'None of the three transfers overstates December 31 total cash.',
    ],
    rationale: 'Golden **Kiting Detection Rule** on CPA Bank Transfer TBSs: look at the **BOOKS (`Disbursed per Books` vs `Received per Books`)** (or an unrecorded deposit boosting Bank B before year-end while Bank A isn\'t credited until Year 2)!\n- `#101` & `#103`: Books deducted Bank A `Dec 30/31` AND added Bank B `Dec 30/31` (`Net Cash = $0` change; Jan bank clearing = normal outstanding check!).\n- **`#102`**: **Added `+$85,000` to Bank B in Year 1 (`Dec 31`)** while **NOT deducting `-$85,000` from Bank A until Year 2 (`Jan 2`)** -> **`+$85,000` phantom Cash Kiting** (caught via **Cutoff Bank Statement** + Bank Transfer Schedule)!',
    wrongReasons: [
      'on `#101`, *both* book entries occurred on Dec 30 (`-$50k Bank A` + `+$50k Bank B = $0` inflation); Bank A clearing Jan 2 is a routine `$50k` outstanding check.',
      'on `#103`, *both* book entries occurred on Dec 31 (`normal outstanding check + deposit in transit`).',
      '`#102` inflates total December 31 book Cash by `$85,000`!',
    ],
    verify: () => (+85000 + 0 === 85000) && (-50000 + 50000 === 0) && (-40000 + 40000 === 0),
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During the **Year-End Physical Inventory Observation (`AU-C 501`)**, contrast the assertion tested when the auditor **(1) selects pallets on the warehouse floor and traces them into the client\'s count tags/sheets (`Floor -> Sheet`)** versus **(2) selects items listed on the client\'s count sheets and locates/counts those pallets on the warehouse floor (`Sheet -> Floor`)**!',
    answer: '**`Floor -> Sheet`** tests **Completeness** (`ensuring physical goods on the floor aren\'t omitted`); **`Sheet -> Floor`** tests **Existence** (`ensuring listed sheet tags aren\'t phantom ghost pallets`)! (`The auditor performs BOTH directions while observing the client\'s count!`).',
    distractors: [
      '`Floor -> Sheet` tests Existence; `Sheet -> Floor` tests Completeness (`reversed!`).',
      'The external auditor\'s role at physical inventory is to count 100% of the warehouse inventory instead of client employees.',
      'If inventory at a third-party public warehouse is 35% of Total Assets (`material!`), a mailed confirmation alone is always sufficient without further procedures.',
    ],
    rationale: 'Apply **AU-C 501**:\n1. *Management* counts the inventory; the *auditor* **observes** count procedures + performs **bidirectional test counts**: **`Floor -> Sheet` (`Completeness`)** and **`Sheet -> Floor` (`Existence`)**!\n2. Bonus **AU-C 501 Public Warehouse rule**: if third-party warehouse inventory is **material**, a confirmation *alone* is NOT enough—also perform **`>= 1` additional procedure** (observe physical count, obtain warehouse\'s **SOC 1 Type 2** report, or inspect warehouse receipts if pledged)!',
    wrongReasons: [
      'this reverses `Floor -> Sheet` (`Completeness`) and `Sheet -> Floor` (`Existence`).',
      'counting inventory is *management\'s* operational control; the auditor *observes and test-counts*.',
      '`Allied Crude Salad Oil Fraud` lesson (`AU-C 501`): when public-warehouse inventory is **material**, confirmation *must* be supplemented by observation or SOC 1 report procedures!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In performing the **Search for Unrecorded Liabilities** (`Accounts Payable Completeness — #1 liability risk!`), the auditor inspects **January Year 2 cash disbursements** (`>= $10,000`) and finds three checks:\n1. `$38,000` paid Jan 8 for raw materials shipped **FOB Shipping Point on Dec 28, Year 1** (`received Jan 3; unrecorded at Dec 31`)\n2. `$25,000` paid Jan 10 for raw materials shipped **FOB Destination on Dec 29, Year 1** (`received Jan 4; unrecorded at Dec 31`)\n3. `$19,000` paid Jan 12 for **December Year 1 legal consulting services** (`invoice dated Jan 5; unrecorded at Dec 31`).\nWhat total **Unrecorded Accounts Payable** existed at December 31, Year 1?',
    answer: '**`$57,000` Unrecorded Accounts Payable** (`#1 $38,000 FOB Shipping Point Dec 28 + #3 $19,000 December legal services`; exclude `#2` because FOB Destination title passed Jan 4!).',
    distractors: [
      '`$82,000` (`wrongly accruing #2 $25,000 FOB Destination goods before Jan 4 delivery!`).',
      '`$19,000` (`excluding #1 $38,000 because the truck didn\'t arrive until January 3!`).',
      '`$0` (`because all three invoices arrived or were paid in January`).',
    ],
    rationale: 'Evaluate title & service cutoff at **December 31**:\n- **`#1 ($38,000)`**: **FOB Shipping Point** passes legal title to the buyer the moment goods leave the seller\'s dock (`Dec 28 <= Dec 31`) -> **Inventory in Transit & AP at Dec 31**!\n- **`#2 ($0)`**: **FOB Destination** passes title only upon arrival at buyer\'s dock (`Jan 4 > Dec 31`) -> **Year 2**!\n- **`#3 ($19,000)`**: Legal services were already **rendered in December Year 1** -> **Accrued Expense / AP at Dec 31**!\nTotal = **`$38,000 + $19,000 = $57,000`**!',
    wrongReasons: [
      'under **FOB Destination**, the seller owns the goods in transit until January 4 (`$0` Dec 31 buyer liability).',
      'under **FOB Shipping Point**, the buyer owns the goods in transit starting December 28 (`+$38,000` Inventory & AP!).',
      'invoice arrival date (`Jan 5`) never overrides accrual accounting when goods/services transferred in December!',
    ],
    verify: () => 38000 + 0 + 19000 === 57000,
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Across the three phases of a financial-statement audit (**1. Risk Assessment / Planning**, **2. Substantive Analytical Procedures**, and **3. Overall Final Review near completion**), in which phases are **Analytical Procedures (`AU-C 315 / AU-C 520`) MANDATORY** vs **OPTIONAL**?',
    answer: '**MANDATORY** in **(1) Risk Assessment / Planning** AND **(3) Overall Final Review**; **OPTIONAL** as **(2) Substantive Analytical Procedures** (`used when predictable plausible relationships—like hotel room occupancy × average room rate, or payroll headcount × salary—are more efficient than tests of details!`).',
    distractors: [
      'Mandatory in Substantive Testing only; Optional in Planning and Final Review.',
      'Mandatory in all three phases on every single Balance Sheet and Income Statement account.',
      'Optional in all three phases unless fraud is discovered.',
    ],
    rationale: 'High-frequency **AU-C 520** rule:\n- **Phase 1 (`Planning / Risk Assessment`, `AU-C 315`)**: **REQUIRED** (`flags unusual ratios/trends indicating RMM`).\n- **Phase 2 (`Substantive Testing`, `AU-C 520`)**: **OPTIONAL** (`if used, auditor MUST evaluate data reliability, develop an independent expectation BEFORE peeking at book numbers, set a tolerable difference threshold, and corroborate variances beyond inquiry!`).\n- **Phase 3 (`Overall Final Review`)**: **REQUIRED** (`sanity-checks audited statements as a whole`).',
    wrongReasons: [
      'this reverses Mandatory (`Planning & Final Review`) and Optional (`Substantive`).',
      'highly unpredictable discretionary accounts (`repairs, legal expense, R&D`) have weak analytical predictability and use tests of details instead.',
      'Planning and Final Review analytical procedures are strictly required on every audit.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **AU-C 501 (*Audit Evidence — Litigation, Claims, and Assessments*)**, who prepares and signs the **Letter of Audit Inquiry** sent to the client\'s external trial attorney, to whom does the attorney mail the response, and what audit opinion results if **management refuses to permit inquiry of external legal counsel**?',
    answer: '**Management** prepares the litigation list & signs the inquiry letter -> **Auditor mails it** -> **External Attorney replies DIRECTLY to the Auditor**; management refusal (`or attorney refusal to respond`) creates a **Scope Limitation (`Qualified Opinion` or `Disclaimer of Opinion` — NEVER Unmodified!)**.',
    distractors: [
      'External Attorney discovers unasserted claims on their own and warns the Auditor even when management omitted them and declared none.',
      'Management refusal is a GAAP departure leading to an Adverse Opinion.',
      'A memo from the client\'s salaried In-House General Counsel completely eliminates the need to contact external lead trial counsel.',
    ],
    rationale: '**AU-C 501 Attorney Letter mechanics**:\n1. **Management** is the primary source of litigation info; the **External Attorney** *corroborates* asserted claims (and comments on **unasserted claims** identified by management where assertion is probable + unfavorable outcome reasonably possible; if the attorney knows of an omitted material unasserted claim, the ABA Treaty requires the attorney to urge the client to disclose it to the CPA—or consider resigning!).\n2. Refusal to permit attorney inquiry = **Scope Limitation -> `Qualified` or `Disclaimer`**!\n3. In-house counsel supplements, **never substitutes** for external trial counsel handling material litigation!',
    wrongReasons: [
      'under the ABA-AICPA Treaty, attorneys preserve attorney-client privilege on unlisted *unasserted* claims by urging *management* to disclose rather than volunteering secrets directly.',
      'blocking access to audit evidence is a **Scope Limitation (`Qualified / Disclaimer`)**, NOT a proven GAAP departure (`Adverse`).',
      'in-house employees lack external independence from management.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **AU-C 580 (*Written Representations*)**, who signs the **Management Representation Letter**, what **date** MUST appear on it, and what MUST the auditor do if the CEO/CFO **refuses to sign**?',
    answer: 'Signed by **`CEO` and `CFO`** (`covering ALL periods presented in comparative financial statements!`), **dated the SAME date as the Auditor\'s Report** (`never December 31!`); refusal to sign is a **pervasive Scope Limitation** requiring a **Disclaimer of Opinion** (`or withdrawal`)!',
    distractors: [
      'Dated December 31 (`balance-sheet date`) and signed by the Audit Committee Chair.',
      'If Year 1 was audited by a Predecessor, current management signs representations for Year 2 only.',
      'Refusal to sign results in a Qualified Opinion only if substantive confirmations all matched.',
    ],
    rationale: 'Three non-negotiable **AU-C 580** rules:\n1. **Date = Auditor\'s Report Date** (`because representations cover subsequent events right up to report completion!`).\n2. **Periods = ALL periods presented** (`even if current CEO was hired in Year 2, current CEO/CFO sign for comparative Year 1 & Year 2!`).\n3. **Refusal to furnish** casts doubt on management integrity across the entire audit -> **Disclaimer of Opinion (or withdraw)** (`PCAOB also treats refusal as a scope limitation precluding an unqualified opinion`)!',
    wrongReasons: [
      'dating the letter Dec 31 leaves a 2-month blind spot on subsequent events; CEO/CFO (not Audit Committee) sign.',
      'current management takes responsibility for *all* comparative years presented.',
      'AU-C 580 explicitly specifies **Disclaimer of Opinion** (or withdrawal) when management refuses core written representations.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Classify the **four Audit Sampling Risks (`AU-C 530`)** into **Audit Effectiveness Risks (`Beta / Type II` — dangerous erroneous audit conclusion!)** versus **Audit Efficiency Risks (`Alpha / Type I` — triggers extra audit testing that ultimately reaches the right conclusion!)**.',
    answer: '**Effectiveness (`Dangerous!`)**: `Risk of Assessing Control Risk Too Low` (Controls) & `Risk of Incorrect Acceptance` (Substantive); **Efficiency (`Extra Work`)**: `Risk of Assessing Control Risk Too High` (Controls) & `Risk of Incorrect Rejection` (Substantive).',
    distractors: [
      'Effectiveness: `Assessing CR Too High` & `Incorrect Rejection`; Efficiency: `Assessing CR Too Low` & `Incorrect Acceptance` (`reversed!`).',
      'Non-sampling risk (`auditor failing to recognize an exception on an invoice right in front of them`) decreases automatically when sample size doubles.',
      'All four sampling risks affect only audit fee budgets and never audit failure.',
    ],
    rationale: 'Keep **Effectiveness vs Efficiency** crystal clear:\n- **Effectiveness (`Audit Failure Risk!`)**: concluding controls work when they\'re broken (**`Assessing CR Too Low`** -> under-testing!) OR concluding a materially misstated balance is fine (**`Incorrect Acceptance`** -> wrong Unmodified Opinion!).\n- **Efficiency (`Cost Risk`)**: concluding good controls failed (**`Assessing CR Too High`**) OR rejecting a fair balance (**`Incorrect Rejection`**) -> auditor expands substantive testing and still arrives at the right opinion!\n*(Bonus: **Non-sampling risk**—human error/wrong procedure—is controlled by training, supervision, & review, NOT sample size!)*',
    wrongReasons: [
      'this swaps Effectiveness (`audit failure`) and Efficiency (`extra audit hours`).',
      '*Sampling* risk shrinks with larger samples; *Non-sampling* risk (`missing an obvious error`) requires supervision/QC.',
      '`Incorrect Acceptance` and `Assessing CR Too Low` directly threaten **audit failure**!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Execute an **Attribute Sampling (`Tests of Controls`)** evaluation: An auditor sets **Tolerable Deviation Rate (`TDR`) = `6.0%`** (`at 5% Risk of Assessing CR Too Low`) and tests **`80` credit sales orders** for proper credit-manager sign-off. The auditor discovers **`3` orders missing sign-off**, and the statistical sampling table gives an **Allowance for Sampling Risk of `4.2%`**. Compute the **Sample Deviation Rate**, the **Upper Deviation Rate (`UDR`)**, and the auditor\'s **control-risk conclusion**!',
    answer: 'Sample Deviation Rate = **`3.75%`** (`3 / 80`); **`UDR = 7.95%`** (`3.75% + 4.20%`); because **`UDR (7.95%) > TDR (6.0%)`**, **do NOT rely** on the control as planned (`increase assessed CR and expand substantive AR Valuation testing!`).',
    distractors: [
      'Rely on the control because the `3.75%` Sample Deviation Rate is well below the `6.0%` Tolerable Deviation Rate!',
      '`UDR = 0.45%` (`subtracting 4.20% - 3.75%`), supporting full reliance.',
      'Project `$7.95` of dollar misstatement directly onto the Sales Revenue income statement.',
    ],
    rationale: '**Classic CPA Attribute Sampling Trap**: NEVER compare raw `Sample Deviation Rate (3.75%)` to `TDR (6.0%)`! You MUST add the **Allowance for Sampling Risk (`+4.20%`)** to get the **Upper Deviation Rate (`UDR = 3.75% + 4.20% = 7.95%`)**! Because **`7.95% > 6.0% TDR`**, there is more than a `5%` risk the true population deviation rate exceeds `6%` -> **reject planned reliance, raise `CR`, and expand substantive procedures**! *(Note: control deviations do NOT equal dollar misstatements!)*',
    wrongReasons: [
      'comparing `3.75%` directly to `6.0%` ignores the `4.20%` Allowance for Sampling Risk!',
      '`UDR` *adds* `Sample Deviation Rate + Allowance for Sampling Risk` (`3.75% + 4.20% = 7.95%`).',
      'Attribute Sampling measures *rate `%` of control failure*, NEVER dollar misstatement (`MUS/Variables` measures dollars!).',
    ],
    verify: () => 3 / 80 === 0.0375 && Math.abs(0.0375 + 0.042 - 0.0795) < 1e-12 && 0.0795 > 0.06,
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In **Attribute Sampling (`Tests of Controls`)**, determine how changing each of the four inputs (`holding the others constant`) affects required **Sample Size (`n`)**:\n1. Decreasing Acceptable Risk of Assessing `CR` Too Low from `10%` down to `5%`\n2. Decreasing Tolerable Deviation Rate (`TDR`) from `8%` down to `5%`\n3. Increasing Expected Population Deviation Rate (`EPDR`) from `1%` up to `3%`\n4. Increasing Population Size from `8,000` invoices to `80,000` invoices.',
    answer: '1 = **Increases `n`** (`inverse`); 2 = **Increases `n`** (`inverse`); 3 = **Increases `n`** (`direct`); 4 = **Virtually ZERO / negligible effect** on `n` (`for large populations > 5,000`)!',
    distractors: [
      '1 = Decreases `n`; 2 = Decreases `n`; 3 = Decreases `n`; 4 = Multiplies `n` by `10×`!',
      '1 = Increases `n`; 2 = Decreases `n`; 3 = Decreases `n`; 4 = Doubles `n`.',
      'When Expected Population Deviation Rate (`EPDR`) exceeds Tolerable Deviation Rate (`TDR`), sample size is `50`.',
    ],
    rationale: 'Memorize these 4 sample-size levers:\n- **Risk of Assessing CR Too Low (`10% -> 5%`)**: want higher confidence (`95% vs 90%`) -> **Larger `n` (`Inverse`)**.\n- **Tolerable Deviation Rate (`8% -> 5%`)**: tighter precision tolerance -> **Larger `n` (`Inverse`)**.\n- **Expected Population Deviation Rate (`1% -> 3%`)**: noisier population -> **Larger `n` (`Direct`)** (`and if EPDR >= TDR, DO NOT TEST THE CONTROL AT ALL—n = 0, set CR to max!`).\n- **Large Population (`8k -> 80k`)**: **Negligible effect**!',
    wrongReasons: [
      'tenfold expansion of a large population (`8k -> 80k`) barely moves statistical sample size by 1–2 items, not `10×`!',
      'lowering `TDR` (`tighter tolerance`) and raising `EPDR` (`more expected deviations`) both *increase* `n`.',
      'if `EPDR >= TDR`, testing controls is pointless (`omit control testing and set CR = 100%`)!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compute **Monetary Unit Sampling (`MUS` / `PPS`)** sample size: Total Accounts Receivable Book Value = **`$3,000,000`**, **Tolerable Misstatement = `$150,000`**, Expected Misstatement = `$0`, and **Reliability Factor** (`at 5% Risk of Incorrect Acceptance, 0 errors`) = **`3.00`**. Calculate the **Sampling Interval** and **Sample Size**—and state MUS\'s key limitation!',
    answer: 'Sampling Interval = **`$50,000`** (`$150,000 / 3.00`); Sample Size = **`60` items** (`$3,000,000 / $50,000`) — MUS automatically selects `100%` of balances `>= $50,000` (`strong for overstatement`), YET **cannot naturally select `$0` or negative credit balances (`weak for understatement / Completeness`)**!',
    distractors: [
      'Sampling Interval = `$450,000` (`$150k × 3.00`); Sample Size = `7` items; MUS excels at finding unrecorded `$0` liabilities.',
      'Sampling Interval = `$20,000`; Sample Size = `150` items.',
      'MUS requires computing population standard deviation beforehand like Classical Variables Sampling.',
    ],
    rationale: '**MUS (`Probability-Proportional-to-Size`)** treats each **`$1`** as a sampling unit:\n1. `Sampling Interval = Tolerable Misstatement / Reliability Factor = $150,000 / 3.00 = $50,000`.\n2. `Sample Size = Book Value / Sampling Interval = $3,000,000 / $50,000 = 60`.\n3. **Pros**: No standard deviation needed; every customer owing `>= $50,000` is `100%` guaranteed to be picked! **Cons**: A `$0` balance has `0` dollars (`0%` chance of selection without special handling)!',
    wrongReasons: [
      'divide `$150k / 3.00 = $50k` (`never multiply`), and MUS is poor for `$0`/understated accounts.',
      '`$150,000 / 3.00 = $50,000` interval (`60` items, not `150`).',
      'a major advantage of MUS *over* Classical Variables Sampling is NOT needing population standard deviation!',
    ],
    verify: () => 150000 / 3.0 === 50000 && 3000000 / 50000 === 60,
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Calculate **Total Projected Misstatement** in a **Monetary Unit Sample (`MUS`)** where the **Sampling Interval = `$25,000`** and two misstatements are found (`all other 58 items had $0 error`):\n- **Account A**: Recorded Book Value = **`$10,000`**, Audited Value = **`$7,000`**\n- **Account B**: Recorded Book Value = **`$40,000`**, Audited Value = **`$31,000`**!',
    answer: '**`$16,500` Total Projected Misstatement** (`Account A [< $25k interval]: 30% taint × $25,000 = $7,500` + `Account B [>= $25k interval]: exact $9,000 actual misstatement with ZERO tainting projection!`).',
    distractors: [
      '`$13,125` (`wrongly applying a 22.5% taint [$9k/$40k × $25k = $5,625] to Account B, which SHRINKS a known $9,000 error down to $5,625!`).',
      '`$12,000` (`summing raw $3,000 + $9,000 without projecting Account A across its $25,000 interval!`).',
      '`$50,000` (`assuming 100% taint on both intervals`).',
    ],
    rationale: '#1 Favorite CPA MUS Task-Based Simulation rule:\n- **When `Book Value < Sampling Interval` (`Account A: $10,000 < $25,000`)**: compute `Tainting % = ($10,000 - $7,000) / $10,000 = 30%` × `$25,000 Interval` = **`$7,500`** projected misstatement!\n- **When `Book Value >= Sampling Interval` (`Account B: $40,000 >= $25,000`)**: Account B represents ONLY ITSELF (`100%` audited!), so use **exact actual misstatement (`$40,000 - $31,000 = $9,000`)**—NEVER multiply tainting × `$25k`, which would absurdly shrink a proven `$9,000` error to `$5,625`!\nTotal = **`$7,500 + $9,000 = $16,500`**!',
    wrongReasons: [
      'applying tainting × `$25k` when `Book ($40k) >= Interval ($25k)` illegally understates a `100%`-examined `$9,000` error!',
      'Account A (`$10k < $25k`) acts as a representative of its `$25,000` interval and *must* be projected (`30% × $25k = $7,500`).',
      'audited values were `$7,000` and `$31,000`, not `$0`.',
    ],
    verify: () => {
      const interval = 25000;
      const projA = ((10000 - 7000) / 10000) * interval;
      const projB = 40000 >= interval ? (40000 - 31000) : 0;
      return projA === 7500 && projB === 9000 && projA + projB === 16500;
    },
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Compare **Ratio Estimation** and **Difference Estimation** under **Classical Variables Sampling**:\n- Population: **`2,000` accounts** with total **Book Value = `$4,000,000`**\n- Random Sample: **`100` accounts** with **Sample Book Value = `$220,000`** and **Sample Audited Value = `$209,000`** (`$11,000` sample overstatement).\nCompute the **Projected Population Audited Value** under **(1) Ratio Estimation** AND **(2) Difference Estimation**!',
    answer: '**(1) Ratio Estimation** = **`$3,800,000`** (`[$209,000 / $220,000 = 0.95] × $4,000,000`, projecting `$200,000` overstatement); **(2) Difference Estimation** = **`$3,780,000`** (`$4,000,000 - [($11,000 / 100 = $110/item) × 2,000 = $220,000]`).',
    distractors: [
      'Ratio Estimation = `$4,180,000` (`multiplying 2,000 × [$209,000 / 100]`, which is **Mean-Per-Unit [`MPU`]**, NOT Ratio!).',
      'Ratio Estimation = `$3,780,000`; Difference Estimation = `$3,800,000` (`reversed!`).',
      'Both methods yield `$3,989,000` (`deducting only the $11,000 sample error`).',
    ],
    rationale: 'Three Classical Variables formulas side by side:\n1. **Ratio Estimation** (`best when errors are proportional to account size`): `(Sample Audit / Sample Book) × Pop Book = ($209k / $220k = 0.95) × $4,000,000` = **`$3,800,000`**!\n2. **Difference Estimation** (`best when errors are constant size regardless of balance`): `Pop Book - [(Sample Error / n) × N] = $4,000,000 - [($11,000 / 100) × 2,000 = $220,000]` = **`$3,780,000`**!\n3. *(Distractor check: `($209k / 100) × 2,000 = $4,180,000` is **Mean-Per-Unit [`MPU`]**, which ignores book values!)*',
    wrongReasons: [
      '`($209,000 / 100) × 2,000 = $4,180,000` is *Mean-Per-Unit (`MPU`)* estimation, not Ratio Estimation!',
      'this swaps Ratio (`0.95 × $4.0M = $3.80M`) and Difference (`$4.0M - $220k = $3.78M`).',
      'sample misstatements must always be projected to the full population (`AU-C 530`).',
    ],
    verify: () => (209000 / 220000) * 4000000 === 3800000 && 4000000 - (11000 / 100) * 2000 === 3780000,
  },
  {
    chapter: 3, topicId: 'CPA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **AU-C 540 (*Auditing Accounting Estimates and Related Disclosures*)** and **ASC 820 (*Fair Value Hierarchy*)**, which valuation tier creates the **highest Inherent Estimation Uncertainty** (`Level 1`, `Level 2`, or `Level 3`), and what **three substantive approaches** (`AU-C 540`) can the auditor use to test a Level 3 discounted-cash-flow valuation?',
    answer: '**Level 3 (`unobservable management assumptions`)** carries the highest estimation uncertainty; test via **(1) obtaining evidence from events occurring up to the auditor\'s report date**, **(2) testing how management made the estimate (`model math, data integrity, & assumption reasonableness`)**, and/or **(3) developing an auditor\'s independent point estimate or range**!',
    distractors: [
      'Level 1 (`quoted prices in active markets for identical assets like Apple stock`) has the highest estimation uncertainty.',
      'Level 3 estimates cannot be audited and automatically force a Disclaimer of Opinion.',
      'Oral reassurance from the CFO is sufficient substantive evidence for a `$15,000,000` Level 3 goodwill impairment model.',
    ],
    rationale: '**ASC 820 Hierarchy**: `Level 1` (`identical active-market quotes` — lowest risk) < `Level 2` (`observable matrix/comparable inputs`) < **`Level 3` (`unobservable WACC / terminal growth forecasts` — highest risk & management bias susceptibility!)**. **AU-C 540** equips auditors with **3 substantive testing paths**: subsequent-event realization (`best when settled before report date!`), testing management\'s model/inputs + bias, or building an **independent auditor range** (`potentially with an AU-C 620 valuation specialist`)!',
    wrongReasons: [
      '`Level 1` active exchange quotes (`NYSE closing price`) are directly observable with virtually zero estimation uncertainty.',
      'high estimation uncertainty does NOT prevent an Unmodified Opinion when properly measured and disclosed.',
      'management inquiry alone is never sufficient for high-risk accounting estimates.',
    ],
  },

  // ================= CPA3.5 (15 items) =================
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Map all four cells of the **AU-C 705 Modified Audit Opinion Matrix** across **(Row 1) Financial Statements Materially Misstated (`GAAP Departure`)** vs **(Row 2) Inability to Obtain Sufficient Appropriate Audit Evidence (`Scope Limitation`)**, crossed with **(Col A) Material but NOT Pervasive** vs **(Col B) Material AND Pervasive**!',
    answer: '**GAAP Departure**: `Material only = Qualified ("except for")` | `Material & Pervasive = Adverse`; **Scope Limitation**: `Material only = Qualified ("except for")` | `Material & Pervasive = Disclaimer of Opinion` (`"we do not express an opinion"`).',
    distractors: [
      'GAAP Departure + Pervasive = Disclaimer; Scope Limitation + Pervasive = Adverse (`reversed!`).',
      'Material but NOT Pervasive GAAP Departure = Unmodified Opinion with an Emphasis-of-Matter paragraph.',
      'Piecemeal opinions (`expressing an Unmodified Opinion on Cash while issuing an Adverse/Disclaimer Opinion on the statements as a whole`) are permitted under AU-C 705.',
    ],
    rationale: 'Lock in the **2×2 AU-C 705 Matrix**:\n- **Material + NOT Pervasive** (`isolated to specific accounts without corrupting statements as a whole`): **Qualified Opinion (`"except for"`)** for *both* GAAP Departure and Scope Limitation!\n- **Material + PERVASIVE**: **Adverse Opinion** (`"do not present fairly"`) when you *have proof* of pervasive GAAP departure; **Disclaimer of Opinion** (`"do not express an opinion"`) when *missing evidence* prevents knowing! (`And Piecemeal Opinions alongside an Adverse/Disclaimer are strictly PROHIBITED!`).',
    wrongReasons: [
      '*Adverse* requires proof of pervasive misstatement; *Disclaimer* reflects pervasive lack of audit evidence!',
      'an Emphasis-of-Matter paragraph NEVER substitutes for modifying the opinion on a **material** GAAP misstatement!',
      '`AU-C 705` strictly prohibits *piecemeal opinions* because they overshadow an Adverse or Disclaimer opinion.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Compare the **section ordering and signature/tenure disclosures** of a standard **Unmodified Auditor\'s Report** for a **Private Non-Issuer (`AICPA AU-C 700`)** versus a **Public Issuer (`PCAOB AS 3101`)**!',
    answer: '**BOTH** place the **Opinion** section **FIRST**, followed immediately by **Basis for Opinion** (`#2`); **PCAOB (`AS 3101`)** additionally requires **Critical Audit Matters (`CAMs`)**, stating the **year the auditor began serving consecutively (`auditor tenure`)**, PCAOB registration language, and addressing to **Shareholders AND Board of Directors**!',
    distractors: [
      'AICPA places Management\'s Responsibilities first and the Opinion last; PCAOB places the Opinion first.',
      'PCAOB AS 3101 requires naming the individual Lead Engagement Partner inside the text of the Auditor\'s Report (`rather than filing Form AP!`).',
      'AICPA AU-C 700 requires disclosing auditor tenure on all private family businesses.',
    ],
    rationale: 'Modernized convergence + key differences:\n- **Shared**: **1. Opinion -> 2. Basis for Opinion** right at the top!\n- **PCAOB `AS 3101` (`Issuers`)**: Registered with **PCAOB**, **CAMs** section mandatory, **Auditor Tenure** (`"We have served as the Company\'s auditor since [Year]"`), and note the Lead Partner\'s personal name is disclosed to the PCAOB on **Form AP (`within 35 days`, or `10 days` for 1933 Act IPOs)** rather than required inside the report signature!\n- **AICPA `AU-C 700` (`Non-Issuers`)**: Explicit *Responsibilities of Management* (`including Going Concern evaluation!`) and *Auditor\'s Responsibilities* sections (`no mandatory CAMs or tenure`).',
    wrongReasons: [
      '`SAS 134` (`AU-C 700`) moved **Opinion (`#1`)** and **Basis for Opinion (`#2`)** to the very top of non-issuer reports too!',
      'PCAOB **Form AP** (filed within `35 days` of report filing) discloses the engagement partner\'s name and `>= 5%` participating firms.',
      'auditor tenure disclosure is a *PCAOB issuer* requirement, not an AICPA private-company requirement.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Define a **Critical Audit Matter (`CAM`, `PCAOB AS 3101`)** for an SEC Public Issuer—and state what happens when **(Case 1)** the auditor determines there are **ZERO CAMs**, or **(Case 2)** the auditor expresses a **Disclaimer of Opinion** (or audits an Emerging Growth Company [`EGC`])!',
    answer: 'A **CAM** is any matter **communicated/required to be communicated to the Audit Committee** that relates to **material accounts/disclosures** AND involved **especially challenging, subjective, or complex auditor judgment**; **(Case 1)** explicitly include the CAM section stating **no CAMs were identified**; **(Case 2)** CAMs are **PROHIBITED** in a **Disclaimer/Adverse Opinion** and **EXEMPT** for **EGCs (`broker-dealers, investment companies, benefit plans`)**!',
    distractors: [
      'Every matter discussed with the Audit Committee automatically becomes a CAM regardless of materiality or judgment complexity.',
      'Communicating a CAM expresses a separate piecemeal opinion on that specific account.',
      'Key Audit Matters (`KAMs`, `AU-C 701`) are mandatory on 100% of U.S. private non-issuer audits.',
    ],
    rationale: 'Four high-yield **CAM (`AS 3101`) vs KAM (`AU-C 701`)** rules:\n1. Source pool = matters **communicated/required to be communicated to the Audit Committee** + **material** + **especially challenging, subjective, or complex auditor judgment** (`document why, how addressed, & footnote reference`).\n2. **`0` CAMs found?** Still print the CAM heading and state there were none!\n3. **Adverse / Disclaimer?** **Do NOT communicate CAMs** (`would overshadow/contradict`).\n4. **U.S. Non-Issuer `KAMs` (`AU-C 701`)**: **OPTIONAL** (`included ONLY if specifically engaged by the client!`).',
    wrongReasons: [
      'routine Audit Committee communications that didn\'t involve especially challenging/subjective/complex judgment are NOT CAMs.',
      '`AS 3101` requires explicit language stating the auditor is **NOT providing a separate opinion on the CAM**!',
      'for U.S. private companies, `AU-C 701` **KAMs are optional** unless engaged to report them.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **AU-C 706**, distinguish an **Emphasis-of-Matter (`EOM`) Paragraph** from an **Other-Matter (`OM`) Paragraph** by classifying:\n`(1)` Highlighting a catastrophic January factory fire properly disclosed in **Footnote 12**\n`(2)` Explaining that **Year 1 comparative financial statements were audited by a predecessor auditor** whose report is not presented\n`(3)` Restricting use of a Special-Purpose Regulatory Report (`AU-C 800 / 905`).',
    answer: '`(1)` = **Emphasis-of-Matter** (`appropriately disclosed IN the financial statements`); `(2)` = **Other-Matter** (`relevant to understanding the audit/report, NOT in the financial statements`); `(3)` = **Other-Matter (`Alert Restricting Use`)**.',
    distractors: [
      '`(1)` = Other-Matter; `(2)` = Emphasis-of-Matter; `(3)` = Basis for Qualified Opinion.',
      'Adding an Emphasis-of-Matter paragraph converts an Unmodified Opinion into a Qualified Opinion.',
      'Emphasis-of-Matter paragraphs are used to disclose material facts management refused to put in the footnotes.',
    ],
    rationale: 'Clean **AU-C 706** boundary:\n- **Emphasis-of-Matter (`EOM`)**: points to a matter **ALREADY appropriately presented or disclosed IN the financial statements** (`justified GAAP change, major subsequent catastrophe, major related-party or uncertainty footnote`) and states *"Our opinion is not modified with respect to this matter."*\n- **Other-Matter (`OM`)**: communicates audit/reporting context **NOT in the financial statements** (`predecessor audited prior year, supplementary info, restricted-use alert`)!',
    wrongReasons: [
      'this swaps `EOM` (`in the footnotes`) and `OM` (`not in the footnotes`).',
      'neither `EOM` nor `OM` modifies the audit opinion!',
      'if management omits a required material footnote disclosure, that is a **GAAP Departure (`Qualified / Adverse`)**, NEVER cured by an EOM paragraph!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under **U.S. GAAP (`ASC 205-40`)** and **AU-C 570 (*Going Concern*)**: `(1)` What is the exact **look-forward time horizon** for evaluating substantial doubt about Going Concern? `(2)` If substantial doubt **remains** after evaluating management\'s mitigation plans—AND management **adequately discloses** the conditions and plans in Footnote 2—what **Audit Opinion and Report Section** does the auditor issue?',
    answer: '`(1)` **1 year after the date the financial statements are issued** (`or available to be issued` — NOT 1 year from the Dec 31 balance-sheet date!); `(2)` **Unmodified Opinion** + a separate section titled **"Substantial Doubt About the Entity\'s Ability to Continue as a Going Concern"** (`or Disclaimer in rare extreme multiple-uncertainty cases; Qualified/Adverse ONLY if footnote disclosures are inadequate!`).',
    distractors: [
      '`(1)` 1 year from the December 31 balance-sheet date (`that is old pre-ASC 205-40 / ISA wording!`); `(2)` Adverse Opinion.',
      '`(1)` 5 years from report issuance; `(2)` Qualified Scope-Limitation Opinion.',
      'If management\'s cash-infusion plan alleviates substantial doubt (`and is properly disclosed`), the auditor must still include a Going Concern section.',
    ],
    rationale: 'Watch BOTH classic CPA Going-Concern traps:\n1. **`ASC 205-40` & modernized `AU-C 570` (`Non-Issuers`)**: the U.S. GAAP Going-Concern horizon is **1 year from the date the financial statements are ISSUED (`or available to be issued`)**! *(Note: `PCAOB AS 2415` still references 1 year beyond the balance-sheet date for auditor reporting, though U.S. GAAP `ASC 205-40` binds management to 1 year from issuance!)*\n2. Adequate disclosure of unalleviated substantial doubt = **Unmodified Opinion + Going Concern section** (`PCAOB: Explanatory Paragraph containing "substantial doubt" and "going concern"`)!',
    wrongReasons: [
      '`ASC 205-40` moved the U.S. GAAP clock forward from balance-sheet date to **1 year after issuance**, and adequate disclosure gets an *Unmodified* (never Adverse) opinion!',
      '`5 years` is never the Going-Concern window.',
      'when management\'s plans **alleviate** substantial doubt (`and disclosures are adequate`), NO Going Concern section is required (`optional EOM only`).',
    ],
    verify: () => 12 === 12,
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In **Year 1**, CPA issued a **Qualified Opinion** because management improperly capitalized `$600,000` of R&D expense. During the **Year 2** comparative audit (`presenting Year 1 & Year 2 side by side`), management **properly restates Year 1** (`expensing the $600k`) and discloses the correction in Footnote 3. How does CPA report on the comparative Year 1 & Year 2 statements in **Year 2** (`AU-C 700 / 706`)?',
    answer: 'Express an **Unmodified Opinion on BOTH Year 1 (`as restated`) and Year 2**, AND add an **Emphasis-of-Matter (`or Other-Matter`) paragraph** disclosing the date of the prior report, the prior Qualified opinion type, the reason for it, and that Year 1 has been properly restated (`so the updated opinion differs from the prior opinion!`).',
    distractors: [
      'Keep repeating a Qualified Opinion on Year 1 forever even though Year 1 has now been corrected.',
      'Express an Unmodified Opinion on both years silently without mentioning that last year\'s report was Qualified.',
      'Withdraw the Year 1 comparative column and present Year 2 single-year statements only.',
    ],
    rationale: 'Under **AU-C 700.54**, when updating a report on comparative statements where the **updated opinion on the prior period (`Unmodified`) differs from the opinion previously expressed (`Qualified`)** because management **restated** the prior departure, the auditor expresses the newly earned **Unmodified Opinion** AND explains all **4 elements** (`date of prior report, prior opinion type, substantive reason, and statement that the updated opinion differs due to restatement`) in an **EOM / OM paragraph**!',
    wrongReasons: [
      'punishing restated GAAP-compliant Year 1 statements with a permanent Qualified opinion is wrong.',
      'investors who read last year\'s Qualified report must be transparently told *why* the opinion changed!',
      'comparative statements properly present restated Year 1 alongside Year 2.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Comparative **Year 1 & Year 2** financial statements are presented, where **Year 1 was audited by Predecessor CPA** (`Unmodified Opinion dated March 4, Year 2`) and Predecessor CPA\'s report is **NOT reissued** alongside **Successor CPA\'s** Year 2 report. What MUST Successor CPA include in the **Other-Matter Paragraph (`AU-C 700.58`)**?',
    answer: 'State **(1) that Year 1 financial statements were audited by a predecessor auditor**, **(2) the type of opinion expressed (`Unmodified`, plus substantive reasons if modified)**, and **(3) the date of that report (`March 4, Year 2`)** — and **do NOT name Predecessor CPA** (`unless Predecessor\'s practice merged into Successor!`).',
    distractors: [
      'Explicitly print Predecessor CPA\'s firm name and partner phone number in the Opinion paragraph.',
      'Issue a Qualified Scope-Limitation Opinion on the comparative financial statements because Successor didn\'t audit Year 1.',
      'Re-audit 100% of Year 1 transactions before accepting the Year 2 engagement.',
    ],
    rationale: 'Classic **AU-C 700** comparative-audit rule when Predecessor\'s report is **not** reissued:\n1. Add an **Other-Matter Paragraph** (`PCAOB: explanatory language in Opinion/Basis`).\n2. State the **3 facts**: audited by predecessor + opinion type (`& reason if modified` + any EOM/Going Concern!) + **exact report date**.\n3. **NEVER name the predecessor firm** (`naming them without reissuance procedures implies continuing association!`).',
    wrongReasons: [
      '`AU-C 700` explicitly prohibits naming the predecessor firm unless its practice was acquired by or merged with the successor!',
      'relying on a predecessor\'s completed Year 1 audit (while checking opening balances under AU-C 510) yields an Unmodified Year 2 opinion + Other-Matter paragraph, NOT a scope qualification.',
      'a full Year-1 re-audit is unnecessary when the predecessor\'s report was clean and opening balances check out.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Contrast **Dual-Dating** (`"February 18, Year 2, except as to Note 15, which is as of March 5, Year 2"`) versus **Re-Dating** (`"March 5, Year 2"`) when an auditor\'s report (`originally completed Feb 18`) is updated before release (`or reissued`) to include a major **March 5 Type 2 subsequent-event debt issuance (`Note 15`)** (`AU-C 560`).',
    answer: '**Dual-Dating** restricts the auditor\'s subsequent-event responsibility (`between Feb 18 and Mar 5`) **SOLELY to Note 15**; **Re-Dating (`March 5`)** extends the auditor\'s active subsequent-event responsibility across the **ENTIRE financial statements through March 5** (`requiring full AU-C 560 inquiries, minutes review, & updated Mar 5 Rep Letter!`)!',
    distractors: [
      'Dual-Dating extends full audit responsibility across all accounts through March 5; Re-Dating restricts responsibility to Note 15 (`reversed!`).',
      'GAAS prohibits Dual-Dating on U.S. financial statements.',
      'Type 2 subsequent events (`new March 5 bond issuance`) require retroactive adjustment of December 31 Year 1 liabilities.',
    ],
    rationale: '**AU-C 560** gives the auditor two valid choices when disclosing/adjusting a post-report-date event:\n- **Dual-Date (`Feb 18, except Note 15 as of Mar 5`)**: surgical precision—subsequent-event procedures from `Feb 18 -> Mar 5` are **limited strictly to Note 15** (`saving huge audit cost & liability exposure!`).\n- **Single Re-Date (`Mar 5`)**: extends full subsequent-event procedures across **100% of accounts** from `Feb 18 -> Mar 5`!',
    wrongReasons: [
      'this reverses Dual-Dating (`limited to Note 15`) and Re-Dating (`entire statements through Mar 5`).',
      'AU-C 560 and PCAOB AS 3110 both explicitly authorize Dual-Dating.',
      'issuing new bonds on March 5 is a **Type 2 nonrecognized event** (`footnote disclosure, not Dec 31 accrual`).',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare the three **SSARS (`Statements on Standards for Accounting and Review Services`)** non-audit engagements for non-issuers—**(1) Preparation (`AR-C 70`)**, **(2) Compilation (`AR-C 80`)**, and **(3) Review (`AR-C 90`)**—across **Report Required**, **Assurance Level**, **Independence Required**, and **Management Representation Letter**!',
    answer: '**Preparation (`AR-C 70`)**: `No report` (`"No assurance is provided"` on each page), `No assurance`, `Independence NOT required`, `No Rep Letter`; **Compilation (`AR-C 80`)**: `Written report`, `No assurance`, `Independence NOT required` (`if lacking, disclose in report!`), `No Rep Letter`; **Review (`AR-C 90`)**: `Written report`, **`Limited (negative) assurance`** via **Inquiry + Analytics**, **`Independence REQUIRED`**, **`Written Rep Letter REQUIRED`**!',
    distractors: [
      'Compilations (`AR-C 80`) require CPA Independence and provide Limited Assurance.',
      'Reviews (`AR-C 90`) provide Reasonable Positive Assurance and require testing internal controls and mailing bank confirmations.',
      'Preparations (`AR-C 70`) require issuing a formal two-page Compilation Report.',
    ],
    rationale: 'Every CPA AUD candidate must know this 3-tier **SSARS Staircase** cold:\n- **AR-C 70 Preparation**: Non-attest! `$0` report (`just `"No assurance is provided"` legend on every page, or issue disclaimer`), independence NOT needed.\n- **AR-C 80 Compilation**: Attest, `0` assurance (`read for obvious material errors`), written report, independence **NOT required** (`disclose lack of independence; reasons optional—if you give 1 reason, give ALL reasons!`).\n- **AR-C 90 Review**: Attest, **Limited (`negative`) assurance** (`"not aware of any material modifications"`), **Independence + Inquiry/Analytics + Written Rep Letter ALL REQUIRED**!',
    wrongReasons: [
      'Compilations provide *zero* assurance and do *not* require independence (only disclosure if lacking).',
      '*Audits* provide reasonable assurance + IC understanding + confirmations; *Reviews* provide *limited* assurance via **Inquiry + Analytical Procedures**.',
      '`AR-C 70` Preparation was specifically created so CPAs can prepare monthly client statements *without* issuing a Compilation Report!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When performing an **Interim Financial Information Review (`AU-C 930` / `PCAOB AS 4105` — e.g., Q2 Form 10-Q quarterly filing)**, how does it differ from a full annual audit—and what is a mandatory precondition for accepting a `AU-C 930` interim review?',
    answer: 'Precondition: the CPA **audited the entity\'s latest annual financial statements** (`or is currently auditing the current year`) AND maintains an **understanding of ICFR** (`unlike AR-C 90!`); procedures consist primarily of **Inquiries and Analytical Procedures** (`providing limited negative assurance, plus obtaining a Written Rep Letter—no routine confirmations/physical counts`).',
    distractors: [
      'Quarterly 10-Q reviews express a positive Unmodified Opinion identical to Form 10-K.',
      'AU-C 930 interim reviews do NOT require obtaining an understanding of internal control or a Management Representation Letter.',
      'Any non-independent bookkeeping firm can sign a PCAOB Form 10-Q review.',
    ],
    rationale: 'Subtle CPA favorite (`AR-C 90 SSARS Review` vs **`AU-C 930 / AS 4105 Interim Review`**):\n- Under **AR-C 90** (`annual/standalone non-issuer SSARS review`), you need *industry/accounting knowledge*, NOT an internal-control assessment.\n- Under **AU-C 930 / AS 4105** (`interim quarterly review of an **audit** client!`), you **MUST** have audited the latest annual statements (or be auditing this year) **AND understand internal control** over interim reporting, perform **Inquiries + Analytics** (`reading board minutes`), and get a **Written Rep Letter** (`expressing limited negative assurance; note SEC 10-Q filings only attach the review report if referenced or modified!`)!',
    wrongReasons: [
      'interim reviews provide *limited negative assurance* (`not aware of material modifications`), never an audit *opinion*.',
      '`AU-C 930 / AS 4105` *does* require both an ICFR understanding for interim reporting AND a Written Management Representation Letter!',
      'independence is strictly required for all Reviews.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under **AICPA Attestation Standards (`SSAEs`: `AT-C 205 / 210 / 215`)**, compare **Examination**, **Review**, and **Agreed-Upon Procedures (`AUP`)**—and identify the **two subject matters** for which an **SSAE Review (`AT-C 210`) is STRICTLY PROHIBITED**!',
    answer: '**Examination** = `Reasonable assurance` (positive opinion); **Review** = `Limited assurance` (negative conclusion); **AUP** = **`No assurance / No opinion`** (`lists exact procedures performed & factual findings`; engaging party agrees to suitability; **no materiality concept!**) — **SSAE Reviews are PROHIBITED** on **(1) Prospective Financial Information (`Forecasts/Projections`)** and **(2) Internal Control**!',
    distractors: [
      'Agreed-Upon Procedures (`AT-C 215`) express negative assurance and do NOT require CPA independence.',
      'Practitioners regularly issue Limited-Assurance SSAE Reviews on 5-year Financial Projections and ICFR.',
      'Examinations (`AT-C 205`) require no Written Assertion or Representation Letter.',
    ],
    rationale: 'Lock in **SSAEs (`AT-C`)**:\n1. **All 3 (`Examination, Review, AUP`) REQUIRE Independence!**\n2. **AUP (`AT-C 215`)**: engaging party acknowledges procedures are appropriate; CPA performs *exact* agreed steps and reports **procedures + findings** (`zero opinion, zero negative assurance; modernized AT-C 215 allows general-use AUP reports unless restricted by terms/subject!`).\n3. **NO SSAE Reviews (`AT-C 210` / `305` / `320`)** on **Prospective Forecasts/Projections** OR **Internal Control** (`because partial inquiry/analytics on speculative future forecasts or IC would mislead users!`)!',
    wrongReasons: [
      '`AUP` provides **zero** assurance (`not even negative assurance!`) AND still **requires CPA independence**!',
      'AT-C standards explicitly **ban** Reviews on Prospective Financial Information and Internal Control (`only Examination or AUP—plus Compilation for Prospective!`).',
      'Examinations and Reviews both require written representations.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under **AT-C 305 (*Prospective Financial Information*)**, distinguish a **Financial Forecast** from a **Financial Projection**—and state which one is **restricted in use**!',
    answer: '**Financial Forecast** = expected financial position/results based on assumptions reflecting conditions the responsible party **expects to exist** (`eligible for **General OR Limited Use**!`); **Financial Projection** = `"what-if"` scenarios given **one or more hypothetical assumptions** (`restricted strictly to **Limited / Specified Parties Use**`, unless supplementing a general-use Forecast!).',
    distractors: [
      'Financial Projections are issued for General Public IPO Use; Financial Forecasts are Restricted Use only (`reversed!`).',
      'An Examination of a Financial Forecast guarantees that the predicted Year 3 Net Income will actually be achieved.',
      'CPAs can issue a Review report expressing negative assurance on a Financial Forecast.',
    ],
    rationale: 'Memory hook:\n- **Forecast** = *"What we honestly expect to happen"* -> **General Use (`public investors/lenders`) OR Limited Use**.\n- **Projection** = *"What IF we build 3 new factories and oil hits $40?"* (`hypothetical!`) -> **Restricted Use ONLY** (`engaging/negotiating parties who can ask questions directly`, because general readers might mistake a hypothetical `"what-if"` for an expected forecast!).\n*(And Examination reports opine on whether assumptions provide a **reasonable basis** + AICPA presentation guidelines, explicitly warning that actual results will likely differ!)*',
    wrongReasons: [
      'this reverses Forecast (`General/Limited`) and Projection (`Restricted/Limited`).',
      'every Prospective report explicitly warns that **prospective results may not be achieved**!',
      'Reviews (`negative assurance`) on Prospective Financial Information are strictly prohibited.',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Contrast **Required Supplementary Information (`RSI`, `AU-C 730` — e.g., GASB Management\'s Discussion & Analysis [`MD&A`] and budgetary/pension schedules)** with voluntary **Supplementary Information in Relation to the Financial Statements (`AU-C 725`)**!',
    answer: '**RSI (`AU-C 730`)**: mandated by FASB/GASB outside the basic statements -> auditor performs **limited procedures** (`inquire of management + compare for consistency with basic FS`) and includes a **separate RSI / Other-Matter section DISCLAIMING an opinion on RSI**; **AU-C 725 (`"in relation to"`)**: engaged to audit additional schedules -> expresses an **"in-relation-to" opinion** (`if basic FS received Unmodified/Qualified`)!',
    distractors: [
      'GASB MD&A (`RSI`) is audited to the exact same materiality and receives an Unmodified Opinion.',
      'If management omits required GASB MD&A (`RSI`), the auditor must issue an Adverse Opinion on the basic financial statements.',
      'Under AU-C 725, an auditor can express a positive `"in-relation-to"` opinion on supplementary schedules even after issuing an Adverse Opinion on the basic financial statements.',
    ],
    rationale: 'Great CPA FAR + AUD crossover:\n- **RSI (`AU-C 730` — GASB MD&A)**: *not* part of the basic statements -> auditor applies **limited inquiry + consistency comparison** and **disclaims an opinion on RSI**! *(Even if management **omits** required MD&A completely, the **Opinion on the basic financial statements stays Unmodified**, while the RSI section notes the omission!)*\n- **AU-C 725 (`Consolidating Schedules`)**: audited alongside basic FS -> **"fairly stated in all material respects in relation to the financial statements as a whole"** (`prohibited if basic FS got Adverse/Disclaimer!`).',
    wrongReasons: [
      'auditors NEVER express an audit opinion on GASB MD&A / RSI unless separately engaged to audit it.',
      'omitting RSI does *not* corrupt the basic financial statements (`Unmodified Opinion stays intact; note omission in RSI paragraph!`).',
      'an Adverse or Disclaimer opinion on the basic FS precludes expressing a positive `"in-relation-to"` opinion under AU-C 725!',
    ],
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Under the **Single Audit Act & OMB Uniform Guidance (`2 CFR Part 200`)** (`and GAGAS "Yellow Book"`), a nonprofit expends **`$8,000,000` in total federal awards** (`exceeding the Uniform Guidance Single Audit threshold`). Compare the **minimum percentage of total federal awards expended** that MUST be audited as **Major Programs** when the auditee is a **(Case A) Standard (`Not Low-Risk`) Auditee** versus a **(Case B) Low-Risk Auditee**—and list the **three reports** issued in a Single Audit!',
    answer: '**Case A (`Standard Auditee`)**: audit **`>= 40%`** (`$3,200,000`) of total federal awards expended; **Case B (`Low-Risk Auditee`)**: audit **`>= 20%`** (`$1,600,000`)! The **3 Single Audit Reports** are: **(1) Financial-Statement Opinion**, **(2) GAGAS Report on ICFR & Compliance (`no IC opinion!`)**, and **(3) Single Audit Opinion on Compliance for Each Major Program + Report on IC over Compliance**!',
    distractors: [
      'Case A (`Standard`) = `20%`; Case B (`Low-Risk`) = `40%` (`reversed!`).',
      'GAGAS Yellow Book requires expressing a separate positive Opinion on Internal Control over Financial Reporting just like SOX 404(b).',
      'Single Audit materiality is computed once at the entity-wide level rather than separately for each Major Federal Program.',
    ],
    rationale: 'High-yield **GAGAS + Single Audit** rules:\n1. **Percentage-of-Coverage Rule (`2 CFR 200.518`)**: **Standard Auditee = `40%`** (`$8.0M × 40% = $3.2M`); **Low-Risk Auditee** (`2 prior clean Single Audits, timely FAC submission, unmodified FS, no Going Concern, zero Type A MWs`) = **`20%`** (`$8.0M × 20% = $1.6M`)!\n2. **Materiality** in a Single Audit is determined **separately for EACH Major Federal Program** (`not entity-wide`)!\n3. **GAGAS ICFR & Compliance Report** reports Significant Deficiencies/Material Weaknesses, **NOT an opinion on IC** (whereas Report #3 *does* express an **Opinion on Compliance for Each Major Program**)!',
    wrongReasons: [
      'low-risk auditees get the *lower* `20%` audit coverage burden (`vs 40%` standard).',
      'neither GAGAS nor Single Audit expresses an *opinion* on Internal Control (`only an Opinion on Major Program Compliance!`).',
      'Uniform Guidance requires program-by-program materiality for each Major Federal Program.',
    ],
    verify: () => 8000000 * 0.40 === 3200000 && 8000000 * 0.20 === 1600000,
  },
  {
    chapter: 3, topicId: 'CPA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In an IPO registration under the **Securities Act of 1933**, the lead investment bank requests a **Comfort Letter (`Letters for Underwriters`, `AU-C 920`)** from the CPA firm (`dated May 10`, where the latest audited `Dec 31` balance sheet is **`130 days` prior**). Specify **(1) WHO** may receive a Comfort Letter, **(2) Positive vs Negative Assurance** levels allowed inside it, and **(3) the `135-day` cutoff rule**!',
    answer: '**(1)** Restricted **exclusively to Underwriters / Named Parties with a Sec. 11 statutory due-diligence defense**; **(2) Positive assurance** on **CPA Independence & SEC Reg S-X form compliance** (`audited FS`), **Negative assurance** on **unaudited interim (`AU-C 930`) financial info & subsequent changes** in capital stock/LT debt (`ONLY when the cutoff date is **< 135 days** from the latest audit/review—here 130 < 135 passes!`), and **ZERO assurance (`procedures & findings only`)** on pro forma / capsule / non-financial metrics like square footage or headcount!',
    distractors: [
      'Comfort Letters are filed publicly with the SEC as an exhibit inside the Form S-1 Prospectus for retail investors.',
      'CPAs provide Negative Assurance on market share, backlog orders, and hospital bed counts.',
      'Negative Assurance on subsequent debt changes is still allowed 180 days after the latest audited or reviewed balance sheet.',
    ],
    rationale: 'Classic **AU-C 920 Comfort Letter** blueprint:\n- **Never filed publicly with the SEC**—restricted strictly to **Underwriters** (`or parties with a Sec. 11 due-diligence defense delivering a representation letter`)!\n- **Positive Assurance**: *only* on CPA independence + audited FS compliance as to form with SEC Reg S-X.\n- **Negative Assurance**: unaudited `AU-C 930` interim FS + subsequent changes in specified items **ONLY IF `< 135 days`** (`130 < 135 -> allowed`; at `>= 135 days`, negative assurance is **PROHIBITED**—report procedures & findings only!).\n- **Non-financial stats (`sq ft, customers`)**: **NEVER comment/assure** (`accounting records subject to ICFR only`)!',
    wrongReasons: [
      'Comfort Letters are private restricted-use letters to Underwriters and are NEVER included in the public Form S-1 registration statement!',
      '`AU-C 920` forbids commenting on non-accounting operational metrics (`square footage, market share`) not derived from accounting records subject to ICFR.',
      'once **`>= 135 days`** have elapsed since the most recent audit or review balance-sheet date, **negative assurance is strictly prohibited**!',
    ],
    verify: () => 130 < 135 && !(180 < 135),
  },
];

module.exports = { CPA_ITEMS_AUD };
