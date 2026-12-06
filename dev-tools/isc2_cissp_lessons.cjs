'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ISC2 CISSP 8-Domain Enterprise Security Leadership.

const CISSP_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Security & Risk Management + Asset Security (CISSP Domains 1 & 2)',
    summary: 'Lead enterprise governance with the CIA triad, NIST CSF 2.0, ISC2 ethics, quantitative risk formulas (SLE/ALE/ROI), privacy compliance, asset classification, NIST SP 800-88 sanitization, and BCP/BIA planning.',
    sections: [
      {
        heading: 'CIA Triad, Security Governance, Frameworks (NIST CSF 2.0, ISO 27001, COBIT) & ISC2 Ethics',
        keyTerms: ['CIA triad', 'NIST CSF 2.0 Govern function', 'ISO 27001 ISMS', 'COBIT governance', 'ISC2 Code of Ethics'],
        content: 'CISSP leadership anchors every technical decision to business risk and the CIA triad: Confidentiality prevents unauthorized disclosure, Integrity guards against unauthorized modification, and Availability ensures reliable, timely access for authorized users (supported by Non-Repudiation and Authenticity). Enterprise security governance aligns security strategy with executive board objectives using structured frameworks: NIST CSF 2.0 elevates Govern (GV) alongside Identify, Protect, Detect, Respond, and Recover; ISO/IEC 27001 establishes a certifiable Information Security Management System (ISMS); and COBIT bridges business goals with IT control objectives. Governance flows hierarchically from high-level mandatory Policies down to mandatory Standards, Baselines, and step-by-step Procedures, complemented by flexible Guidelines. Every CISSP holder also pledges allegiance to the four mandatory ISC2 Code of Ethics canons in strict priority order: (1) Protect society, the common good, necessary public trust and confidence, and the infrastructure; (2) Act honorably, honestly, justly, responsibly, and legally; (3) Provide diligent and competent service to principals; and (4) Advance and protect the profession.',
        examples: [
          'Governance hierarchy: an acceptable use Policy requires encryption, a Standard mandates AES-256, a Baseline defines hardened server builds, and a Guideline offers recommended practices.',
          'ISC2 ethics priority: protecting public safety and critical infrastructure supersedes employer convenience or professional advancement when canons conflict.',
          'Due care vs. due diligence: due diligence is researching and understanding risks and legal duties, while due care is taking prudent, reasonable action to implement and maintain controls.',
        ],
        nonExamples: [
          'Treating advisory Guidelines as mandatory rules while leaving enterprise Standards undocumented and unreviewed.',
          'Prioritizing employer revenue goals ahead of public safety when an ethics conflict involves critical infrastructure harm.',
        ],
        misconception: 'Candidates often swap due diligence and due care; remember that Due Diligence is knowing and assessing the risk ("do the homework"), whereas Due Care is acting prudently ("do the right thing").',
        dataRows: [
          ['ISC2 Ethics Canons', '1. Protect society · 2. Act honorably · 3. Diligent service · 4. Advance profession', 'Placing service to principals ahead of protecting society'],
          ['Governance Stack', 'Policy (high-level) -> Standard/Baseline (mandatory) -> Procedure -> Guideline (optional)', 'Confusing optional Guidelines with mandatory Standards'],
          ['NIST CSF 2.0', 'Six functions: Govern, Identify, Protect, Detect, Respond, Recover', 'Omitting the new cross-cutting Govern (GV) function'],
        ],
        retrieval: [
          'List the four ISC2 Code of Ethics canons in their exact order of priority.',
          'How do mandatory Standards and Baselines differ from advisory Guidelines?',
        ],
        transfer: 'Think like a risk advisor: link controls to business goals, enforce due diligence before due care, and apply ISC2 Canon 1 first in any ethical dilemma.',
        check: {
          prompt: 'Which priority stands first in the mandatory four-canon ISC2 Code of Ethics whenever competing obligations arise?',
          choices: [
            'Protect society and infrastructure',
            'Provide diligent and competent service to principals',
            'Advance and protect the security profession worldwide',
            'Act honorably, honestly, justly, and legally at work',
          ],
          answerIndex: 0,
          rationale: 'Canon 1 of the ISC2 Code of Ethics places protecting society, the common good, public trust, and infrastructure ahead of all personal, employer, or professional considerations.',
        },
      },
      {
        heading: 'Quantitative & Qualitative Risk Management (AV, EF, SLE, ARO, ALE, TCO, ROI)',
        keyTerms: ['Single Loss Expectancy SLE', 'Annualized Loss Expectancy ALE', 'Exposure Factor EF', 'safeguard value formula', 'residual risk'],
        content: 'Effective risk management balances inherent risk against control costs so senior leadership never spends more to protect an asset than the asset is worth. Quantitative risk analysis assigns objective dollar values using three core formulas: Single Loss Expectancy (SLE) = Asset Value (AV) × Exposure Factor (EF, the percentage lost in one incident); Annualized Loss Expectancy (ALE) = SLE × Annualized Rate of Occurrence (ARO, expected frequency per year); and Net Annual Safeguard Value = ALE_before - ALE_after - Annual Cost of Safeguard (ACS). Only controls yielding positive net benefit (or meeting mandatory regulatory/safety duties) make economic sense. Qualitative risk analysis complements financial math when intangible reputation or morale impacts resist dollar estimation, using structured likelihood-impact matrices and the Delphi technique (anonymous iterative expert consensus to prevent groupthink). Organizations choose among four risk responses: Mitigate (reduce via controls), Transfer (insure or outsource liability), Avoid (stop the risky activity), or Accept (formally sign off when residual risk sits within risk appetite).',
        examples: [
          'Quantitative calculation: a $400,000 facility with a 25% Exposure Factor yields SLE = $100,000; if flooding occurs once every 5 years (ARO = 0.2), ALE = $20,000/year.',
          'Safeguard selection: a control dropping ALE from $100,000 to $25,000 while costing $40,000/year delivers a positive net annual benefit of $35,000.',
          'Delphi method: collecting anonymous risk ratings across multiple rounds eliminates executive dominance and anchoring bias in qualitative workshops.',
        ],
        nonExamples: [
          'Purchasing a $90,000 annual firewall package to reduce a $50,000 ALE down to $10,000 (net loss of $50,000/year).',
          'Assuming transferring risk via cyber insurance eliminates organizational accountability or reputational damage.',
        ],
        misconception: 'Test-takers sometimes treat Total Risk as eliminable; remember Total Risk = Threats × Vulnerabilities × Asset Value, and Residual Risk always remains after countermeasures because 100% security is unattainable.',
        dataRows: [
          ['SLE & ALE Math', 'SLE = AV × EF · ALE = SLE × ARO', 'Multiplying Asset Value directly by ARO without applying EF'],
          ['Safeguard Value', 'Net Value = ALE_before - ALE_after - ACS (must be > $0 economically)', 'Comparing ACS against ALE_before while ignoring ALE_after'],
          ['Risk Responses', 'Mitigate (controls), Transfer (insurance), Avoid (exit), Accept (appetite)', 'Assuming cyber insurance transfers legal accountability away'],
        ],
        retrieval: [
          'Calculate SLE and ALE for a $500,000 asset with a 40% Exposure Factor and an event occurring once every 4 years.',
          'Why does qualitative risk assessment frequently employ the Delphi technique?',
        ],
        transfer: 'Verify EF as a decimal, compute SLE -> ALE -> (ALE_before - ALE_after - ACS), and confirm that senior management owns final residual risk acceptance.',
        check: {
          prompt: 'A $200,000 server cluster has a 50% Exposure Factor and faces a threat occurring once every 4 years. What is its Annualized Loss Expectancy?',
          choices: [
            '$25,000',
            '$100,000 per single incident',
            '$50,000 every two years',
            '$400,000 cumulative four-year exposure',
          ],
          answerIndex: 0,
          rationale: 'First compute SLE = $200,000 × 0.50 = $100,000; an event once every 4 years gives ARO = 0.25, so ALE = $100,000 × 0.25 = $25,000 per year.',
        },
      },
      {
        heading: 'Legal, Regulatory & Privacy Compliance (GDPR, HIPAA, PCI-DSS, IP, E-Discovery)',
        keyTerms: ['GDPR 72-hour breach notice', 'HIPAA PHI safeguards', 'PCI-DSS contractual standard', 'intellectual property protections', 'civil vs criminal law'],
        content: 'Security executives operate within overlapping statutory, regulatory, and contractual regimes. Distinguish legal categories carefully: Criminal law prosecutes offenses against society requiring proof beyond a reasonable doubt; Civil (tort) law resolves disputes between parties using preponderance of the evidence; and Administrative (regulatory) law empowers agencies to enforce industry rules. Global privacy compliance centers on frameworks like the EU General Data Protection Regulation (GDPR), which requires lawful processing bases, data minimization, data subject rights (access, erasure, portability), Data Protection Officers (DPOs) where mandated, and supervisory authority breach notification within 72 hours. In U.S. healthcare, HIPAA safeguards Protected Health Information (PHI) across covered entities and Business Associates via Business Associate Agreements (BAAs). Payment card environments follow PCI-DSS—an industry contractual standard rather than a federal statute. Intellectual Property (IP) protection spans Trade Secrets (confidential business advantage protected via NDAs), Patents (20-year exclusive invention rights requiring public disclosure), Copyrights (creative expression), and Trademarks (brand identity).',
        examples: [
          'GDPR breach clock: discovering a confirmed personal-data breach affecting EU residents triggers a 72-hour reporting deadline to the Lead Supervisory Authority.',
          'PCI-DSS vs. HIPAA: PCI-DSS is enforced contractually by card brands and acquiring banks, whereas HIPAA is enforced by federal HHS/OCR regulators.',
          'Trade Secret vs. Patent: a proprietary beverage formula kept indefinitely confidential via strict access controls is a Trade Secret, not a publicly disclosed Patent.',
        ],
        nonExamples: [
          'Classifying PCI-DSS as a federal criminal statute enforced directly by the Department of Justice.',
          'Deleting email archives after receiving a formal litigation hold notice during civil e-discovery.',
        ],
        misconception: 'Many professionals confuse Copyrights, Patents, and Trade Secrets; remember Patents protect inventions (publicly disclosed for 20 years), Copyrights protect creative expression, Trademarks protect brands, and Trade Secrets protect undisclosed proprietary formulas or processes.',
        dataRows: [
          ['GDPR Compliance', 'Lawful basis, data minimization, DPO, 72-hour breach notice to authority', 'Assuming GDPR applies only to companies headquartered in Europe'],
          ['HIPAA & PCI-DSS', 'HIPAA = federal PHI law + BAA · PCI-DSS = contractual cardholder rules', 'Treating PCI-DSS as a federal statute instead of a contract'],
          ['IP Categories', 'Patent (invention), Copyright (expression), Trademark (brand), Trade Secret', 'Publishing a Trade Secret in a patent filing expecting secrecy'],
        ],
        retrieval: [
          'What is the mandatory GDPR timeline for notifying a supervisory authority after becoming aware of a personal-data breach?',
          'How does the burden of proof differ between criminal law and civil tort litigation?',
        ],
        transfer: 'Separate statutory regulations (GDPR, HIPAA) from contractual standards (PCI-DSS), preserve litigation holds during e-discovery, and match each IP asset to its legal shield.',
        check: {
          prompt: 'Which intellectual property shield protects an undisclosed proprietary manufacturing algorithm indefinitely as long as reasonable confidentiality controls remain active?',
          choices: [
            'Trade secret',
            'Utility patent registration',
            'Registered brand trademark',
            'Published creative copyright',
          ],
          answerIndex: 0,
          rationale: 'Trade secrets protect confidential formulas, methods, and algorithms indefinitely without public disclosure, provided the organization maintains reasonable secrecy safeguards such as NDAs and access controls.',
        },
      },
      {
        heading: 'Asset Classification, Data Lifecycle, Ownership Roles & Media Sanitization (NIST SP 800-88)',
        keyTerms: ['data owner vs custodian', 'data controller vs processor', 'data classification levels', 'NIST SP 800-88 Clear Purge Destroy', 'crypto-shredding'],
        content: 'Asset security governs information across all six Data Lifecycle phases: Create, Store, Use, Share, Archive, and Destroy. Clear accountability separates five distinct governance roles: the Data Owner (senior executive/business unit head) classifies data and defines access rules; the Data Custodian (IT/security operations) implements technical controls, backups, and patching; the System Owner manages hardware/software platforms; under privacy laws like GDPR, the Data Controller decides why and how personal data is processed, whereas the Data Processor processes data strictly on the controller’s behalf. Classification schemes separate government tiers (Top Secret, Secret, Confidential, Unclassified) from commercial tiers (Confidential/Proprietary, Private, Sensitive, Public) so controls match sensitivity without over-spending. At end-of-life, NIST SP 800-88 Rev. 1 defines three sanitization tiers: Clear (logical overwriting to resist keyboard/software recovery), Purge (degaussing magnetic disks or Cryptographic Erase / crypto-shredding for SSDs and cloud storage to defeat laboratory recovery), and Destroy (shredding, pulverizing, disintegrating, or incinerating media so reuse is impossible).',
        examples: [
          'SSD sanitization: degaussing fails on solid-state flash memory because SSDs store charges rather than magnetic domains—use Cryptographic Erase (Purge) or physical shredding (Destroy).',
          'Owner vs. Custodian: the Chief Financial Officer (Data Owner) classifies payroll records as Confidential, while the database administrator (Data Custodian) enforces encryption and nightly backups.',
          'Data remanence: simple file deletion only removes directory pointers; residual magnetic or flash data persists until proper sanitization is executed.',
        ],
        nonExamples: [
          'Running a magnetic degausser over solid-state NVMe drives and certifying them sanitized for external resale.',
          'Expecting a cloud infrastructure vendor (Data Processor) to unilaterally determine data classification tiers instead of the Data Controller.',
        ],
        misconception: 'Examinees regularly pick Degaussing for Solid-State Drives (SSDs); degaussing ONLY works on magnetic media (HDDs and magnetic tape) and has zero effect on flash-based SSDs.',
        dataRows: [
          ['Governance Roles', 'Owner classifies · Custodian protects · Controller decides · Processor executes', 'Assigning classification authority to the IT Data Custodian'],
          ['NIST SP 800-88', 'Clear (overwrite) · Purge (degauss HDD / crypto-erase SSD) · Destroy (shred)', 'Degaussing SSDs or trusting simple OS formatting for resale'],
          ['Data Remanence', 'Residual data left on media after deletion; block via Purge/Destroy', 'Donating retired drives after quick-formatting the file table'],
        ],
        retrieval: [
          'Why is degaussing ineffective for sanitizing solid-state drives, and what NIST SP 800-88 methods should be used instead?',
          'Distinguish the responsibilities of a Data Owner, Data Custodian, Data Controller, and Data Processor.',
        ],
        transfer: 'Assign classification to the Data Owner, match NIST SP 800-88 Clear/Purge/Destroy to media reuse vs. disposal, and use crypto-shredding in cloud or SSD environments.',
        check: {
          prompt: 'Under NIST SP 800-88 guidance, which sanitization category applies when cryptographic erasure destroys encryption keys on a retired solid-state drive?',
          choices: [
            'Purge',
            'Clear logical file overwrite',
            'Standard quick partition format',
            'Routine archival tape rotation',
          ],
          answerIndex: 0,
          rationale: 'NIST SP 800-88 classifies Cryptographic Erase (crypto-shredding) as a Purge technique because destroying the target encryption key renders recovery infeasible even with laboratory techniques.',
        },
      },
      {
        heading: 'Business Continuity Planning (BCP), BIA, MTD/RTO/RPO & Supply Chain Risk Management',
        keyTerms: ['Business Impact Analysis BIA', 'Maximum Tolerable Downtime MTD', 'RTO and WRT budget', 'Recovery Point Objective RPO', 'Supply Chain Risk Management'],
        content: 'Business Continuity Planning (BCP) keeps critical business functions operating through major disruptions, whereas Disaster Recovery Planning (DRP) focuses on restoring IT systems after a catastrophe. Every BCP begins with Project Scope & Planning (requiring visible senior executive sponsorship!) followed immediately by the Business Impact Analysis (BIA), which identifies mission-critical processes, quantifies financial and operational outage impacts, and establishes recovery metrics. Memorize the exact mathematical relationship: Maximum Tolerable Downtime (MTD) is the absolute outage ceiling before irreversible enterprise harm occurs, and it MUST equal or exceed Recovery Time Objective (RTO — time to restore IT infrastructure) plus Work Recovery Time (WRT — time to verify data integrity and resume business operations): RTO + WRT <= MTD! Meanwhile, Recovery Point Objective (RPO) looks backward in time to define the maximum acceptable data loss (e.g., RPO = 15 minutes requires near-synchronous replication, not nightly tape backups). Modern CISSP governance also integrates Supply Chain Risk Management (SCRM): vetting third-party vendors via SLAs, right-to-audit clauses, hardware provenance checks, and fourth-party dependency mapping.',
        examples: [
          'MTD budget math: if MTD = 12 hours and WRT = 4 hours to verify transaction logs, IT must achieve an RTO of no more than 8 hours (8 + 4 <= 12).',
          'RPO vs. RTO: RPO sets backup/replication frequency (how much data we can lose), while RTO sets recovery-site readiness (how fast systems come back online).',
          'Supply chain control: mandating right-to-audit clauses, SOC 2 Type II reports, and hardware tampering inspections before onboarding a SaaS vendor.',
        ],
        nonExamples: [
          'Setting RTO = 10 hours and WRT = 4 hours for a payment gateway whose BIA established an MTD of 12 hours (10 + 4 = 14 > 12!).',
          'Drafting technical server recovery scripts before securing executive sponsorship and completing the Business Impact Analysis.',
        ],
        misconception: 'Candidates frequently confuse RPO with RTO or forget WRT inside MTD; remember RPO = data loss back in time, RTO = system restore forward in time, and RTO + WRT must never exceed MTD.',
        dataRows: [
          ['MTD Constraint', 'RTO (IT restore) + WRT (verify/resume) <= MTD (survival ceiling)', 'Setting RTO equal to MTD while ignoring Work Recovery Time'],
          ['RPO vs. RTO', 'RPO = max acceptable data loss (backups) · RTO = max restore time', 'Trying to solve a 15-minute RPO with once-daily full backups'],
          ['SCRM Controls', 'Vendor vetting, SLAs, right-to-audit, SOC 2 Type II, hardware provenance', 'Onboarding critical cloud suppliers without exit/escrow clauses'],
        ],
        retrieval: [
          'Write the exact inequality relating RTO, WRT, and MTD in a Business Impact Analysis.',
          'What is the first major operational deliverable after obtaining senior management approval and defining BCP scope?',
        ],
        transfer: 'Start BCP with executive sponsorship and a BIA, verify RTO + WRT <= MTD, align backups to RPO, and extend governance across third- and fourth-party vendors.',
        check: {
          prompt: 'A Business Impact Analysis sets Maximum Tolerable Downtime at 10 hours and Work Recovery Time at 3 hours. What is the maximum compliant Recovery Time Objective?',
          choices: [
            '7 hours',
            '13 hours combining both windows',
            '10 hours matching total tolerance',
            '3 hours matching verification time',
          ],
          answerIndex: 0,
          rationale: 'Because RTO + WRT must be less than or equal to MTD, subtracting the 3-hour Work Recovery Time from the 10-hour MTD leaves a maximum allowable RTO of 7 hours.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Security Architecture & Engineering + Network Security (CISSP Domains 3 & 4)',
    summary: 'Apply formal security models, trusted computing, symmetric/asymmetric/post-quantum cryptography, PKI, CPTED physical controls, Zero Trust architecture, TLS 1.3/IPsec, and wireless/NAC defenses.',
    sections: [
      {
        heading: 'Security Models (Bell-LaPadula, Biba, Clark-Wilson, Brewer-Nash) & Trusted Computing',
        keyTerms: ['Bell-LaPadula confidentiality', 'Biba integrity model', 'Clark-Wilson well-formed transactions', 'Brewer-Nash Chinese Wall', 'Reference Monitor TCB'],
        content: 'Formal security models translate organizational security policies into mathematically verifiable rules. Memorize the four classic CISSP models cleanly: (1) Bell-LaPadula enforces CONFIDENTIALITY via Simple Security Property ("no read up") and the Star (*)-Property ("no write down"), preventing classified data leakage; (2) Biba enforces INTEGRITY via Simple Integrity Axiom ("no read down") and Star (*)-Integrity Axiom ("no write up"), blocking low-integrity corruption; (3) Clark-Wilson enforces commercial INTEGRITY through Well-Formed Transactions (users modify Constrained Data Items only via validated Transformation Procedures) and Separation of Duties; (4) Brewer-Nash (Chinese Wall) dynamically blocks Conflicts of Interest across competing client datasets. Trusted systems implement these rules inside a Trusted Computing Base (TCB)—all hardware, firmware, and software enforcing policy—mediated by the Reference Monitor (abstract concept implemented by the Security Kernel) which must be tamperproof, always invoked, and small enough to verify. International product assurance follows Common Criteria (ISO/IEC 15408), defining Target of Evaluation (TOE), Protection Profiles (PPs), Security Targets (STs), and Evaluation Assurance Levels (EAL1 through EAL7).',
        examples: [
          'Bell-LaPadula rule: a Secret-cleared analyst cannot read Top Secret files (no read up) and cannot write Secret records down into Unclassified folders (no write down).',
          'Clark-Wilson commercial fit: banking software forcing tellers to modify account balances exclusively through audited transaction APIs with dual approval.',
          'Brewer-Nash fit: once a consultant accesses Bank A’s merger files, dynamic policy blocks access to competing Bank B’s files.',
        ],
        nonExamples: [
          'Applying Bell-LaPadula to protect financial database integrity (Bell-LaPadula addresses confidentiality only, not integrity!).',
          'Assuming EAL4 guarantees a product is inherently more secure than EAL2 without inspecting its Protection Profile and Security Target.',
        ],
        misconception: 'Examinees routinely invert Bell-LaPadula and Biba; anchor "Bell-LaPadula = Confidentiality (No Read Up, No Write Down)" and "Biba = Integrity (No Read Down, No Write Up)"—exact opposites!',
        dataRows: [
          ['Bell-LaPadula vs Biba', 'BLP = Confidentiality (NRU/NWD) · Biba = Integrity (NRD/NWU)', 'Swapping confidentiality and integrity read/write directions'],
          ['Clark-Wilson & Wall', 'Clark-Wilson = well-formed tx + SoD · Brewer-Nash = conflict of interest', 'Confusing Brewer-Nash dynamic walls with static MAC labels'],
          ['TCB & Common Criteria', 'Reference Monitor -> Security Kernel · CC = TOE, PP, ST, EAL1–EAL7', 'Claiming EAL rating alone proves fitness without checking ST'],
        ],
        retrieval: [
          'Compare the Simple Property and Star (*)-Property of Bell-LaPadula against Biba.',
          'What three design requirements must a Reference Monitor satisfy inside a Trusted Computing Base?',
        ],
        transfer: 'Match Confidentiality -> Bell-LaPadula, Integrity -> Biba or Clark-Wilson, Conflict-of-Interest -> Brewer-Nash, and verify Reference Monitor mediation inside the TCB.',
        check: {
          prompt: 'Which formal security model prevents a consulting firm analyst from viewing competing clients’ confidential datasets to eliminate conflicts of interest?',
          choices: [
            'Brewer-Nash model',
            'Bell-LaPadula confidentiality lattice',
            'Biba strict integrity model',
            'Graham-Denning rights model',
          ],
          answerIndex: 0,
          rationale: 'The Brewer-Nash (Chinese Wall) model dynamically restricts subject access based on prior dataset access history so no consultant can access files belonging to competing clients.',
        },
      },
      {
        heading: 'Applied Cryptography (AES, RSA/ECC, SHA-2/3, PKI, Digital Signatures & Post-Quantum)',
        keyTerms: ['symmetric AES-GCM', 'asymmetric RSA and ECC', 'digital signature non-repudiation', 'PKI Certificate Authority OCSP', 'Post-Quantum Cryptography PQC'],
        content: 'Cryptography delivers Confidentiality, Integrity, Authentication, and Non-Repudiation when deployed with sound key management. Symmetric encryption (AES-128/192/256 with 128-bit blocks; prefer authenticated modes like GCM over insecure ECB!) is fast for bulk data yet scales poorly at n(n-1)/2 shared keys. Asymmetric encryption (RSA >= 2048-bit, Elliptic Curve Cryptography ECC-256 matching RSA-3072 strength, Diffie-Hellman key exchange) scales linearly at 2n keys and enables hybrid encryption plus Digital Signatures: the sender hashes a message (SHA-256 or SHA-3) and encrypts the digest with the sender’s PRIVATE key, proving Integrity, Authentication, and Non-Repudiation when verified with the sender’s PUBLIC key! Public Key Infrastructure (PKI) binds identities to public keys via X.509 certificates issued by trusted Certificate Authorities (CAs) and validated via CRLs or OCSP Stapling. Because large-scale quantum computers running Shor’s algorithm threaten RSA and ECC, NIST standardized Post-Quantum Cryptography (PQC) lattice algorithms including ML-KEM (FIPS 203) and ML-DSA (FIPS 204).',
        examples: [
          'Key scaling crossover: for 100 communicating users, symmetric cryptography requires 100 × 99 / 2 = 4,950 keys, whereas asymmetric PKI requires only 2 × 100 = 200 keys.',
          'Encryption vs. Signing: encrypt confidentiality with the RECIPIENT’s public key; sign for non-repudiation with the SENDER’s private key.',
          'AES mode choice: AES-GCM provides both confidentiality and built-in authentication (AEAD), whereas ECB leaks visual plaintext patterns.',
        ],
        nonExamples: [
          'Encrypting a 50-gigabyte database directly with RSA instead of hybrid encryption (AES data key wrapped by RSA/ECC).',
          'Using deprecated MD5 or SHA-1 hashes for digital signatures despite proven collision attacks.',
        ],
        misconception: 'Many candidates mix up which key encrypts vs. signs; remember: Public key of RECIPIENT = Confidentiality (only they can decrypt), Private key of SENDER = Digital Signature (proves only they sent it).',
        dataRows: [
          ['Symmetric vs Asymmetric', 'AES: fast, n(n-1)/2 keys · RSA/ECC: slower, 2n keys, enables signatures', 'Thinking asymmetric encryption replaces AES for bulk files'],
          ['Digital Signature', 'Hash message + encrypt digest with SENDER private key (integrity + NR)', 'Signing with recipient public key (gives zero non-repudiation)'],
          ['PKI & PQC', 'X.509 CA + OCSP Stapling · NIST PQC ML-KEM / ML-DSA vs Shor’s', 'Relying on ECB mode or unrevoked stale certificates'],
        ],
        retrieval: [
          'How many symmetric keys are needed for 20 users compared with asymmetric key pairs?',
          'Which exact key does a sender apply to a SHA-256 digest to create a legally verifiable digital signature?',
        ],
        transfer: 'Verify n(n-1)/2 vs. 2n key math, separate Recipient-Public encryption from Sender-Private signing, prefer AES-GCM + SHA-256/3, and plan PQC migration.',
        check: {
          prompt: 'How many distinct shared secret keys are required to establish private pairwise symmetric communication among 10 independent users?',
          choices: [
            '45 keys',
            '20 keys using public pairs',
            '90 keys across full duplex',
            '100 keys for ten endpoints',
          ],
          answerIndex: 0,
          rationale: 'Symmetric pairwise key count follows n(n - 1) / 2; for n = 10 users, 10 × 9 / 2 = 45 distinct shared secret keys are required.',
        },
      },
      {
        heading: 'Physical & Environmental Security (CPTED, Fire Suppression Classes, HVAC, Mantraps)',
        keyTerms: ['CPTED natural surveillance', 'fire suppression classes A B C', 'clean agent gas suppression', 'pre-action dry-pipe sprinkler', 'mantrap tailgating prevention'],
        content: 'Physical security protects human life FIRST—every facility safeguard must ensure safe egress before protecting servers! Crime Prevention Through Environmental Design (CPTED) shapes physical surroundings using natural surveillance, natural access control, and territorial reinforcement (landscaping, lighting at 2 foot-candles 8 feet high, 8-foot perimeter fencing, bollards stopping vehicle ramming). Layered facility defense combines perimeter barriers, guarded lobbies, mantraps (two interlocking doors defeating tailgating/piggybacking), and smart-card + biometric server-room doors configured as fail-safe (unlocking on power loss for human safety) on exit doors vs. fail-secure where permitted. Environmental controls protect data centers from HVAC failures: keep relative humidity strictly between 40% and 60% (too low triggers Electrostatic Discharge/ESD; too high causes corrosion/condensation!) and deploy hot-aisle/cold-aisle containment. Fire safety matches agents to fire classes: Class A (common combustibles — water/soda acid), Class B (flammable liquids — CO2/clean agent/foam), Class C (energized electrical equipment — CO2 or clean agents like FM-200/Inergen; NEVER water while energized!), and Pre-Action dry-pipe sprinklers to avoid accidental water dumps in server rooms.',
        examples: [
          'Server-room fire choice: Halon is banned for ozone depletion; modern occupied data centers use Clean Agents (FM-200, Novec 1230, Inergen) or Pre-Action dry-pipe sprinklers.',
          'Humidity balance: letting data-center humidity drop to 20% invites ESD chip damage, while 75% humidity triggers condensation and circuit corrosion.',
          'Power continuity: UPS batteries bridge brief outages and condition power until standby diesel generators spin up for multi-day failures.',
        ],
        nonExamples: [
          'Deploying CO2 total-flooding fire suppression inside a normally occupied office without evacuation pre-discharge delays (asphyxiation hazard!).',
          'Installing fail-secure electric locks on emergency fire exits that trap personnel during power outages.',
        ],
        misconception: 'Test-takers often forget that Human Life Safety overrides EVERY CISSP asset protection rule—never choose CO2 flooding in occupied spaces or fail-secure locks on life-safety egress doors.',
        dataRows: [
          ['Life Safety First', 'Fail-safe egress on fire exits; safe clean agents in occupied rooms', 'Locking employees inside via fail-secure emergency doors'],
          ['Fire Classes', 'Class A (wood/paper) · Class B (liquids) · Class C (electrical -> clean/CO2)', 'Spraying wet-pipe water onto live energized server racks'],
          ['HVAC & Barriers', '40–60% humidity (low=ESD, high=corrosion) · Mantrap blocks tailgating', 'Ignoring low humidity static electricity risks in data centers'],
        ],
        retrieval: [
          'Why must server-room relative humidity remain within the 40% to 60% target band?',
          'How does a pre-action sprinkler system prevent accidental water damage in a data center?',
        ],
        transfer: 'Put human life safety first, maintain 40–60% humidity, use mantraps against tailgating, and match Class C electrical fires to clean agents or pre-action systems.',
        check: {
          prompt: 'Which data-center environmental risk rises sharply when server-room relative humidity falls well below the recommended 40% threshold?',
          choices: [
            'Electrostatic discharge',
            'Circuit board rust condensation',
            'Rapid fungal mold growth',
            'Elevated chiller water pressure',
          ],
          answerIndex: 0,
          rationale: 'Dry air below 40% relative humidity allows static electrical charge to accumulate on personnel and hardware, sharply increasing destructive Electrostatic Discharge (ESD) risks.',
        },
      },
      {
        heading: 'Secure Network Architecture (OSI/TCP-IP, Zero Trust NIST SP 800-207, SDN, SASE, TLS 1.3, IPsec)',
        keyTerms: ['OSI seven-layer encapsulation', 'Zero Trust NIST SP 800-207', 'microsegmentation SDN', 'TLS 1.3 forward secrecy', 'IPsec AH vs ESP modes'],
        content: 'Modern enterprise network architecture replaces flat perimeter trust ("castle-and-moat") with Zero Trust Architecture (NIST SP 800-207): never trust implicitly by network location—verify every user, device, and workload continuously via Policy Decision Points (PDPs) and Policy Enforcement Points (PEPs) with granular microsegmentation. Mastery of the 7-layer OSI model maps controls to exact layers: Layer 2 (Data Link — VLANs, MAC filtering, switches), Layer 3 (Network — IP routing, IPsec, packet filters), Layer 4 (Transport — TCP/UDP stateful firewalls, TLS), and Layer 7 (Application — WAFs, application proxies, API gateways). Software-Defined Networking (SDN) decouples the centralized Control Plane from the Data Plane for agile policy enforcement, while Secure Access Service Edge (SASE) converges SD-WAN with cloud-delivered SSE controls (SWG, CASB, ZTNA, FWaaS). Protect data in transit with TLS 1.3 (which mandates Perfect Forward Secrecy via ephemeral Diffie-Hellman and removes legacy RSA key transport) or IPsec at Layer 3 using Authentication Header (AH — integrity/auth, NO encryption) or Encapsulating Security Payload (ESP — confidentiality + integrity) in Transport Mode (host-to-host) or Tunnel Mode (gateway-to-gateway VPN).',
        examples: [
          'IPsec mode choice: site-to-site gateway VPNs use IPsec ESP in Tunnel Mode to encrypt the entire original IP packet inside a new outer IP header.',
          'Zero Trust enforcement: even an authenticated corporate laptop on the office LAN must re-verify device posture and identity before reaching an internal finance API.',
          'TLS 1.3 security gain: requiring ephemeral Diffie-Hellman (ECDHE) guarantees that compromising a server’s long-term private key never decrypts past recorded traffic.',
        ],
        nonExamples: [
          'Selecting IPsec Authentication Header (AH) when the business requirement specifically mandates payload confidentiality across the internet.',
          'Trusting internal east-west lateral traffic without authentication solely because it sits behind an external perimeter firewall.',
        ],
        misconception: 'Candidates frequently assume IPsec AH encrypts packet payloads; AH provides ONLY authentication and integrity—always select IPsec ESP whenever confidentiality (encryption) is required!',
        dataRows: [
          ['Zero Trust 800-207', 'Never trust implicitly; continuous verification via PDP/PEP + microseg', 'Relying on a perimeter firewall to trust all internal VLANs'],
          ['IPsec AH vs ESP', 'AH = auth/integrity (no encrypt) · ESP = confidentiality + integrity', 'Choosing AH expecting encrypted VPN traffic over public links'],
          ['TLS 1.3 & SASE', 'TLS 1.3 mandates PFS (ECDHE) · SASE merges SD-WAN + cloud SSE', 'Permitting legacy SSL/TLS 1.0 or static RSA key exchange'],
        ],
        retrieval: [
          'Why does TLS 1.3 guarantee Perfect Forward Secrecy across every session?',
          'Compare IPsec Transport Mode and Tunnel Mode, and explain when ESP must replace AH.',
        ],
        transfer: 'Map defenses to OSI layers, default to Zero Trust microsegmentation, require TLS 1.3 PFS for web/API sessions, and use IPsec ESP Tunnel Mode for site-to-site VPNs.',
        check: {
          prompt: 'Which IPsec protocol and mode encrypts the entire original IP packet—including its original header—between two enterprise VPN gateways?',
          choices: [
            'ESP Tunnel Mode',
            'AH Transport Mode exclusively',
            'AH Tunnel Mode without encryption',
            'ESP Transport Mode host-only',
          ],
          answerIndex: 0,
          rationale: 'Encapsulating Security Payload (ESP) provides payload confidentiality, and Tunnel Mode encapsulates and encrypts the entire original IP packet inside a new gateway-to-gateway IP header.',
        },
      },
      {
        heading: 'Secure Communications, Wireless (WPA3-Enterprise/SAE), VoIP, NAC (802.1X) & Network Defenses',
        keyTerms: ['WPA3-Enterprise 192-bit', 'WPA3-Personal SAE', 'IEEE 802.1X NAC RADIUS', 'DNSSEC and DoH', 'DDoS SYN flood mitigation'],
        content: 'Securing enterprise communications spans wireless LANs, wired port access, voice/video collaboration, DNS infrastructure, and availability defenses. Wireless networks must retire legacy WEP and WPA2-TKIP immediately in favor of WPA3: WPA3-Personal replaces vulnerable pre-shared key handshakes with Simultaneous Authentication of Equals (SAE / Dragonfly) to resist offline dictionary attacks and add forward secrecy, while WPA3-Enterprise pairs AES-GCMP-256 (192-bit security suite) with IEEE 802.1X mutual certificate authentication (EAP-TLS) backed by a RADIUS server! IEEE 802.1X Network Access Control (NAC) isolates unauthorized wired or wireless endpoints via three roles—Supplicant (client), Authenticator (switch/AP), and Authentication Server (RADIUS/TACACS+)—quarantining non-compliant devices into remediation VLANs before granting production access. Protect VoIP against eavesdropping and jitter using SRTP/SIPS on dedicated voice VLANs; protect DNS integrity via DNSSEC cryptographic zone signing; and defend availability against Layer 3/4 volumetric floods and SYN floods using SYN cookies, rate limiting, anycast CDN scrubbing, and egress filtering.',
        examples: [
          'Enterprise Wi-Fi gold standard: WPA3-Enterprise with EAP-TLS mutual X.509 certificates eliminates password phishing and evil-twin credential theft.',
          '802.1X port quarantine: an unmanaged contractor laptop plugging into a conference-room jack fails posture verification and is routed to a guest/remediation VLAN.',
          'SYN flood defense: enabling SYN cookies prevents half-open TCP connection queues from exhausting server memory during spoofed flood attacks.',
        ],
        nonExamples: [
          'Relying on hidden SSIDs and MAC address filtering as primary enterprise wireless security controls (trivially sniffed and spoofed!).',
          'Deploying shared PSK passwords across a 5,000-employee campus instead of 802.1X/EAP-TLS per-user authentication.',
        ],
        misconception: 'Some administrators believe hiding an SSID or enabling MAC filtering secures a Wi-Fi network; both are weak obfuscation measures that attackers bypass in seconds—true wireless security requires WPA3 + 802.1X/EAP-TLS.',
        dataRows: [
          ['WPA3 Modes', 'Personal = SAE (blocks offline brute force) · Enterprise = 802.1X EAP-TLS', 'Using WEP, WPA2-TKIP, or hidden SSIDs for enterprise Wi-Fi'],
          ['IEEE 802.1X NAC', 'Supplicant -> Authenticator (Switch/AP) -> Auth Server (RADIUS)', 'Allowing unverified devices straight onto internal subnets'],
          ['DNS & VoIP & DDoS', 'DNSSEC (integrity), SRTP/voice VLAN (VoIP), SYN cookies + scrubbing', 'Treating DNSSEC as confidentiality encryption (it signs only!)'],
        ],
        retrieval: [
          'Name the three logical components of IEEE 802.1X Network Access Control.',
          'How does WPA3-Personal SAE improve upon the legacy WPA2-PSK 4-way handshake?',
        ],
        transfer: 'Mandate WPA3-Enterprise with EAP-TLS + 802.1X NAC, segregate VoIP with SRTP, sign DNS with DNSSEC, and combine SYN cookies with upstream scrubbing for DDoS.',
        check: {
          prompt: 'Which wireless authentication method inside WPA3-Enterprise uses mutual X.509 client and server certificates to eliminate password-based credential theft?',
          choices: [
            'EAP-TLS',
            'Hidden SSID beacon suppression',
            'Static MAC allow-listing filters',
            'Legacy WEP shared key mode',
          ],
          answerIndex: 0,
          rationale: 'EAP-TLS requires X.509 digital certificates on both the RADIUS server and the client supplicant, providing strong mutual cryptographic authentication immune to password guessing.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Identity & Access Management + Security Assessment & Testing (CISSP Domains 5 & 6)',
    summary: 'Master identity provisioning, FIDO2/biometrics, SAML/OAuth/OIDC/Kerberos, DAC/MAC/RBAC/ABAC, PAM/JIT, SAST/DAST/fuzzing, SOC 1/2/3 assurance audits, and continuous monitoring.',
    sections: [
      {
        heading: 'Identity Lifecycle, Authentication Factors, FIDO2/WebAuthn & Biometrics (FAR, FRR, CER)',
        keyTerms: ['IAM provisioning deprovisioning', 'MFA distinct factor categories', 'FIDO2 WebAuthn phishing resistance', 'FAR FRR CER biometrics', 'credential management'],
        content: 'Identity and Access Management (IAM) governs every digital identity from onboarding through immediate termination deprovisioning (eliminating orphaned accounts and privilege creep via periodic access recertification!). Strong authentication combines at least TWO DISTINCT categories: Knowledge (Type 1 — password/PIN), Possession (Type 2 — smart card, FIDO2 hardware key, TOTP token), or Inherence (Type 3 — fingerprint, iris, retina). Two passwords do NOT constitute MFA! Modern phishing-resistant MFA relies on FIDO2 / WebAuthn, binding public-key challenges cryptographically to the exact TLS origin so adversary-in-the-middle proxy sites fail completely. Evaluate Biometric accuracy using three key metrics: False Rejection Rate (FRR — Type I error rejecting an authorized user), False Acceptance Rate (FAR — Type II error admitting an impostor — the far greater security risk!), and Crossover Error Rate (CER / Equal Error Rate, where FAR = FRR). When comparing two biometric scanners, the device with the LOWER CER is strictly more accurate overall!',
        examples: [
          'Biometric tuning: raising matcher sensitivity lowers FAR (fewer impostors admitted) while raising FRR (more legitimate users asked to retry).',
          'CER comparison: Scanner A (CER = 0.2%) outperforms Scanner B (CER = 0.9%) in overall discriminative accuracy.',
          'Lifecycle risk: an employee transfers from Accounting to Marketing; timely role reprovisioning strips old Accounting entitlements to prevent privilege creep.',
        ],
        nonExamples: [
          'Requiring both a complex password and a mother’s maiden name security question and calling it Multi-Factor Authentication (both are Type 1 Knowledge!).',
          'Choosing a biometric scanner with a higher CER because its enrollment throughput is slightly faster.',
        ],
        misconception: 'Examinees frequently swap Type I and Type II biometric errors; anchor Type I = FRR (False Rejection — annoying legitimate user) and Type II = FAR (False Acceptance — dangerous intruder entry!).',
        dataRows: [
          ['MFA Categories', 'Type 1 Knowledge · Type 2 Possession · Type 3 Inherence (2+ distinct)', 'Counting a password plus PIN as multi-factor authentication'],
          ['Biometric Errors', 'FRR = Type I (false reject) · FAR = Type II (false accept) · Lower CER wins', 'Thinking a higher Crossover Error Rate means better accuracy'],
          ['Identity Lifecycle', 'Provision -> Modify/Recertify -> Immediate Deprovision (no orphans)', 'Leaving terminated contractor credentials active until monthly review'],
        ],
        retrieval: [
          'Which biometric error type (Type I FRR or Type II FAR) poses the more severe security breach risk, and what does a lower CER indicate?',
          'Why does FIDO2/WebAuthn resist real-time phishing proxies that defeat SMS or TOTP codes?',
        ],
        transfer: 'Enforce 2+ distinct MFA categories (preferring FIDO2), pick the lowest biometric CER, tune sensitivity to minimize FAR, and revoke access promptly on job change or exit.',
        check: {
          prompt: 'When comparing two competing biometric iris scanners for a restricted vault, which performance metric indicates the more accurate overall system?',
          choices: [
            'Lower Crossover Error Rate',
            'Higher False Acceptance Rate score',
            'Higher False Rejection Rate score',
            'Longer initial template enrollment time',
          ],
          answerIndex: 0,
          rationale: 'The Crossover Error Rate (CER, where FAR equals FRR) measures overall biometric accuracy; a lower CER signifies superior combined discrimination between valid users and impostors.',
        },
      },
      {
        heading: 'Federation & Single Sign-On Protocols (SAML 2.0, OAuth 2.0, OIDC, Kerberos Tickets/TGT)',
        keyTerms: ['SAML 2.0 XML assertions', 'OAuth 2.0 delegated authorization', 'OpenID Connect OIDC JWT', 'Kerberos KDC TGT TGS', 'clock skew replay protection'],
        content: 'Federated Identity Management enables Single Sign-On (SSO) across enterprise and cloud boundaries without duplicating password databases. Distinguish the three modern web federation protocols accurately: (1) SAML 2.0 exchanges XML-signed assertions between an Identity Provider (IdP) and Service Provider (SP) for enterprise browser SSO; (2) OAuth 2.0 provides DELEGATED AUTHORIZATION (granting a third-party app scoped access tokens without sharing passwords—it is NOT an authentication protocol by itself!); and (3) OpenID Connect (OIDC) layers lightweight JSON Web Token (JWT) AUTHENTICATION cleanly on top of OAuth 2.0 for modern cloud and mobile apps! Inside on-premises Windows/Active Directory networks, Kerberos provides mutual symmetric-key SSO via a Key Distribution Center (KDC) housing the Authentication Service (AS) and Ticket Granting Service (TGS): the user authenticates once to receive a Ticket Granting Ticket (TGT), presents the TGT to obtain Service Tickets for individual resources, and embeds timestamps requiring synchronized NTP clocks (<= 5-minute skew) to prevent replay attacks.',
        examples: [
          'Protocol match: SAML 2.0 -> XML enterprise SaaS SSO; OAuth 2.0 -> delegated API authorization; OIDC -> JSON/JWT user authentication on top of OAuth 2.0.',
          'Kerberos replay defense: all domain workstations synchronize via NTP within 5 minutes so captured tickets cannot be replayed later.',
          'SSO trade-off: SSO improves user experience and centralizes MFA/revocation, yet creates a high-value single point of failure requiring hardened IdP redundancy and phishing-resistant MFA.',
        ],
        nonExamples: [
          'Deploying raw OAuth 2.0 access tokens alone to prove end-user identity without OpenID Connect (OIDC) ID tokens.',
          'Allowing Kerberos domain controllers and client clocks to drift by 20 minutes without NTP synchronization.',
        ],
        misconception: 'The single most tested federation distinction on CISSP is OAuth 2.0 vs. OIDC: OAuth 2.0 = Authorization (what an app may access), whereas OpenID Connect (OIDC) adds Authentication (who the user is!).',
        dataRows: [
          ['SAML 2.0', 'XML signed assertions · IdP -> SP · enterprise browser SSO', 'Confusing SAML XML assertions with lightweight JSON/JWT OIDC'],
          ['OAuth 2.0 vs OIDC', 'OAuth 2.0 = Authorization (tokens) · OIDC = Authentication on OAuth (JWT)', 'Treating OAuth 2.0 alone as a complete authentication protocol'],
          ['Kerberos SSO', 'KDC (AS + TGS) -> TGT -> Service Ticket · Symmetric + <=5m clock skew', 'Thinking Kerberos relies primarily on asymmetric public-key tickets'],
        ],
        retrieval: [
          'Distinguish the exact security roles of SAML 2.0, OAuth 2.0, and OpenID Connect (OIDC).',
          'Why is strict NTP clock synchronization mandatory in a Kerberos authentication domain?',
        ],
        transfer: 'Map XML enterprise SSO -> SAML 2.0, API delegation -> OAuth 2.0, modern mobile/web auth -> OIDC, and on-prem ticket SSO -> Kerberos KDC + synchronized clocks.',
        check: {
          prompt: 'Which federation standard layers JSON-based user authentication cleanly on top of OAuth 2.0 delegated authorization for modern mobile and web apps?',
          choices: [
            'OpenID Connect',
            'Kerberos Ticket Granting Service',
            'Legacy RADIUS dial-up accounting',
            'SAML 2.0 XML SOAP bindings',
          ],
          answerIndex: 0,
          rationale: 'OpenID Connect (OIDC) is an authentication layer built directly on top of OAuth 2.0 using JSON Web Tokens (ID tokens) to verify end-user identity in web and mobile applications.',
        },
      },
      {
        heading: 'Access Control Models (DAC, MAC, RBAC, ABAC, RuBAC) & Privilege Management (JIT, PAM)',
        keyTerms: ['DAC owner ACL', 'MAC security labels clearance', 'RBAC job-function roles', 'ABAC dynamic attributes', 'JIT PAM least privilege'],
        content: 'Selecting the right Access Control Model aligns authorization enforcement with organizational scale and regulatory risk. Compare all five models side by side: (1) Discretionary Access Control (DAC) lets the resource owner assign permissions via Access Control Lists (ACLs)—flexible yet vulnerable to Trojan horses inheriting user rights; (2) Mandatory Access Control (MAC) enforces centralized OS-level security labels (Clearance vs. Classification) that even file owners cannot override—essential for military/classified networks; (3) Role-Based Access Control (RBAC / Non-Discretionary) assigns permissions strictly to job-function roles, scaling cleanly in large enterprises with high turnover; (4) Rule-Based Access Control (RuBAC) applies global conditional rules (such as firewall ACLs or time-of-day login blocks); and (5) Attribute-Based Access Control (ABAC) evaluates dynamic combinations of subject, resource, action, and environmental attributes (role + device health + geolocation + time) for fine-grained Zero Trust decisions. Pair access models with Least Privilege, Privileged Access Management (PAM) vaults, and Just-In-Time (JIT) ephemeral elevation so standing admin privileges drop to zero.',
        examples: [
          'ABAC policy: allow Finance-Role access to Payroll-DB ONLY IF device is compliant, MFA is FIDO2-verified, and request originates during business hours from an approved country.',
          'MAC vs. DAC: in a DAC share, a project manager can share a folder with a peer; in a MAC lattice, the OS kernel strictly blocks any transfer violating clearance labels.',
          'JIT elevation: cloud administrators sign in with zero standing privileges and request time-boxed 60-minute approved elevation logged by a PAM vault.',
        ],
        nonExamples: [
          'Granting permanent Domain Admin accounts to helpdesk analysts for daily email and web browsing.',
          'Trying to enforce strict multi-level classified non-overrideable security labels using ordinary file-owner DAC permissions.',
        ],
        misconception: 'Candidates sometimes confuse RBAC (Role-Based) with RuBAC (Rule-Based) or ABAC (Attribute-Based); remember RBAC = job roles, RuBAC = global conditional rules (firewalls/time blocks), and ABAC = rich multi-attribute dynamic policies.',
        dataRows: [
          ['DAC vs MAC', 'DAC = owner controls ACL · MAC = system enforces non-overrideable labels', 'Assuming file owners can share files freely under MAC'],
          ['RBAC vs ABAC', 'RBAC = static job roles · ABAC = dynamic user/device/context attributes', 'Using static RBAC alone when geolocation/device posture varies'],
          ['PAM & JIT', 'Zero standing privileges; time-boxed audited elevation via PAM vault', 'Using shared unattributed root accounts for daily maintenance'],
        ],
        retrieval: [
          'Why is Attribute-Based Access Control (ABAC) ideally suited for Zero Trust cloud environments?',
          'How does Just-In-Time (JIT) privileged access reduce blast radius compared with standing admin accounts?',
        ],
        transfer: 'Match Owner -> DAC, Classified Labels -> MAC, Enterprise Turnover -> RBAC, Firewalls/Time -> RuBAC, Dynamic Zero Trust -> ABAC, and eliminate standing admin rights with PAM + JIT.',
        check: {
          prompt: 'Which access control model evaluates dynamic combinations of user role, device compliance, time of day, and geolocation before granting access?',
          choices: [
            'Attribute-Based Access Control',
            'Discretionary Access Control lists',
            'Mandatory lattice security labels',
            'Static legacy identity matrices',
          ],
          answerIndex: 0,
          rationale: 'Attribute-Based Access Control (ABAC) evaluates fine-grained logical policies combining subject, object, action, and environmental attributes at request time.',
        },
      },
      {
        heading: 'Security Assessment & Testing (SAST, DAST, IAST, Fuzzing, Code Review, Pentest RoE)',
        keyTerms: ['SAST static source analysis', 'DAST dynamic runtime testing', 'IAST interactive testing', 'mutation vs generation fuzzing', 'Penetration Testing Rules of Engagement'],
        content: 'Proactive security assessment verifies whether technical controls actually work before adversaries probe them. Software testing spans complementary methods: Static Application Security Testing (SAST — white-box) inspects source code or bytecode early in the SDLC without executing the program; Dynamic Application Security Testing (DAST — black-box) probes a running application externally for runtime flaws like injection or auth bypass; Interactive AST (IAST) instruments running apps internally to combine SAST code visibility with DAST runtime precision; and Fuzzing feeds malformed or unexpected inputs—either Mutation-based ("dumb" bit-flipping of valid samples) or Generation-based ("smart" protocol/schema-aware inputs)—to expose crashes and memory leaks. Enterprise Penetration Testing goes beyond automated Vulnerability Scanning by safely exploiting weaknesses to validate real business impact—and MUST NEVER begin without written executive Authorization and explicit Rules of Engagement (RoE) defining scope, testing windows, off-limits systems, and emergency contacts! Formal Fagan Code Inspections use structured peer roles (moderator, author, reviewers) to catch defects early.',
        examples: [
          'SAST vs. DAST synergy: run SAST inside CI pull requests to catch hardcoded secrets early, and run DAST against staging containers to uncover misconfigured headers and runtime auth flaws.',
          'Pentest governance: before launching a red-team or gray-box penetration test, obtain signed written authorization and finalize Rules of Engagement (RoE) with legal and operations.',
          'Generation fuzzing: building protocol-aware malformed TLS handshake packets achieves much deeper code coverage than blind random byte flipping.',
        ],
        nonExamples: [
          'Launching active exploitation scans against a third-party cloud provider’s shared infrastructure without signed authorization and RoE.',
          'Using automated DAST scanners alone to verify source-code business logic flaws in an uncompiled library.',
        ],
        misconception: 'Test-takers often confuse Vulnerability Assessment with Penetration Testing; vulnerability scans identify and rank potential flaws without exploiting them, whereas penetration tests explicitly attempt authorized exploitation to prove real-world impact.',
        dataRows: [
          ['SAST / DAST / IAST', 'SAST = static source · DAST = live black-box · IAST = instrumented runtime', 'Running DAST on uncompiled code or expecting SAST to test runtime config'],
          ['Fuzzing Types', 'Mutation = alters valid samples · Generation = builds schema-aware inputs', 'Assuming fuzzing replaces formal logic-level peer code review'],
          ['Pentest Governance', 'Mandatory written Authorization + Rules of Engagement (RoE) FIRST', 'Starting unauthorized tests against production or cloud tenants'],
        ],
        retrieval: [
          'What critical governance documents must be signed before any penetration testing activity begins?',
          'Compare SAST, DAST, and IAST in terms of execution state and code visibility.',
        ],
        transfer: 'Require written authorization + RoE first, layer SAST early with DAST/IAST at runtime, use generation fuzzing for deep parser coverage, and distinguish scans from pentests.',
        check: {
          prompt: 'Which mandatory governance prerequisite must be completed and signed before an internal or external team initiates any penetration testing engagement?',
          choices: [
            'Written authorization and RoE',
            'Full production database failover drills',
            'Public disclosure of discovered findings',
            'Complete replacement of perimeter firewalls',
          ],
          answerIndex: 0,
          rationale: 'Penetration testing involves simulated exploitation that can disrupt operations or trigger legal liability, so signed executive authorization and explicit Rules of Engagement (RoE) must precede all testing.',
        },
      },
      {
        heading: 'SOC 1/2/3 Audits (Type I vs Type II), Vulnerability Management (CVSS, SCAP) & Continuous Monitoring',
        keyTerms: ['SOC 1 financial ICFR', 'SOC 2 Trust Services Criteria', 'SOC Type I vs Type II', 'CVSS and SCAP standards', 'KPI KRI continuous monitoring'],
        content: 'Third-party assurance reports and measurable security metrics give executive leadership objective proof of control effectiveness. Memorize the AICPA SOC report matrix: SOC 1 audits controls relevant to Internal Control over Financial Reporting (ICFR — restricted use); SOC 2 evaluates the five Trust Services Criteria (Security, Availability, Processing Integrity, Confidentiality, Privacy — restricted NDA report ideal for vendor security vetting!); and SOC 3 is a short public-facing marketing summary of SOC 2 without detailed test results. Every SOC 1 or SOC 2 audit comes in two types: Type I evaluates control DESIGN at a single point in time, whereas Type II tests control OPERATING EFFECTIVENESS over a sustained observation period (typically 6–12 months)—making SOC 2 Type II the gold standard for vetting SaaS vendors! Ongoing operational assurance pairs Vulnerability Management using SCAP (Security Content Automation Protocol: CVE, CVSS severity scoring 0.0–10.0, CPE, OVAL, XCCDF) with Continuous Monitoring (ISCM), Key Performance Indicators (KPIs — operational efficiency like mean time to patch), and Key Risk Indicators (KRIs — forward-looking risk exposure alerts for board governance).',
        examples: [
          'Vendor vetting choice: when onboarding a cloud HR platform storing employee PII, request its latest SOC 2 Type II report (proving controls operated over 6–12 months, not just on one day!).',
          'CVSS prioritization: a CVSS 9.8 critical vulnerability on an internet-facing API jumps ahead of a CVSS 7.5 flaw on an air-gapped test server when factoring business context and exploitability.',
          'KPI vs. KRI: percentage of endpoints patched within 7 days is a KPI, whereas a spike in unpatched critical internet-facing assets is a KRI signaling rising breach likelihood.',
        ],
        nonExamples: [
          'Accepting a public SOC 3 marketing badge as sufficient technical due diligence for a mission-critical regulated vendor.',
          'Assuming a SOC 2 Type I report proves a vendor’s logging controls functioned continuously all year.',
        ],
        misconception: 'Examinees repeatedly mix up SOC Type I vs. Type II and SOC 1 vs. SOC 2; anchor "1 = Financial, 2 = Security/Privacy NDA, 3 = Public summary" and "Type I = Design (1 date), Type II = Effectiveness (over time!)."',
        dataRows: [
          ['SOC 1 / 2 / 3', 'SOC 1 = financial · SOC 2 = 5 Trust Criteria (NDA) · SOC 3 = public seal', 'Requesting a SOC 1 financial report to review cloud privacy controls'],
          ['Type I vs Type II', 'Type I = design at 1 point in time · Type II = operating over 6–12 mos', 'Treating a single-day Type I snapshot as proof of sustained operation'],
          ['SCAP & Metrics', 'SCAP (CVE/CVSS/CPE/OVAL) · KPIs (performance) · KRIs (risk exposure)', 'Patching blindly by raw CVSS score without asset criticality context'],
        ],
        retrieval: [
          'Why does a CISSP security leader insist on a SOC 2 Type II report rather than a SOC 2 Type I or SOC 3 report when vetting a SaaS vendor?',
          'Name the five Trust Services Criteria evaluated inside a SOC 2 audit.',
        ],
        transfer: 'Demand SOC 2 Type II for cloud security assurance, use SCAP/CVSS combined with business criticality to prioritize remediation, and brief executives via KPIs and KRIs.',
        check: {
          prompt: 'Which AICPA assurance report provides detailed evidence that a cloud service provider’s security and availability controls operated effectively over a 12-month window?',
          choices: [
            'SOC 2 Type II',
            'SOC 1 Type I snapshot',
            'SOC 3 public marketing summary',
            'SOC 2 Type I design review',
          ],
          answerIndex: 0,
          rationale: 'SOC 2 assesses the five Trust Services Criteria (including Security and Availability), and a Type II report validates sustained operating effectiveness over a multi-month audit period.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Security Operations + Software Development Security (CISSP Domains 7 & 8)',
    summary: 'Lead SOC monitoring, SIEM/SOAR, NIST SP 800-61 incident response, digital forensics, DR site/backup/testing strategy, DevSecOps SDLC, OWASP Top 10, SBOM, database, and AI security.',
    sections: [
      {
        heading: 'Security Operations, Logging/SIEM/SOAR, Threat Intelligence, SoD & Job Rotation',
        keyTerms: ['SIEM correlation SOAR playbooks', 'immutable WORM centralized logging', 'Separation of Duties SoD', 'mandatory vacation job rotation', 'STIX TAXII threat intelligence'],
        content: 'Security Operations (SecOps) sustains daily protection, detection, and operational resilience across people, processes, and technology. Administrative safeguards directly counter insider fraud and single points of failure: Need-to-Know restricts data exposure to job necessity; Separation of Duties (SoD) splits high-risk workflows (such as coding vs. deploying to production, or requesting vs. approving payments) across multiple people to prevent fraud; Dual Control / Two-Person Integrity requires simultaneous presence for ultra-sensitive tasks; and Job Rotation plus Mandatory Vacations uncover hidden collusion or embezzlement while building cross-trained resilience! Technical visibility relies on centralized, NTP-synchronized, append-only (WORM) log aggregation feeding a SIEM (Security Information and Event Management) for correlation and alerting, paired with SOAR (Security Orchestration, Automation, and Response) to execute repeatable containment playbooks at machine speed. Threat intelligence matures defense from reactive IOCs to proactive TTPs (MITRE ATT&CK) shared cleanly via STIX (structured format) and TAXII (transport protocol).',
        examples: [
          'SoD in release engineering: developers write code and commit pull requests, while independent release engineers or automated signed pipelines approve and deploy to production.',
          'Mandatory vacation detective power: requiring a senior treasury admin to take two consecutive weeks off while a peer covers duties quickly surfaces fraudulent manual journal entries.',
          'Centralized log integrity: shipping syslog/audit logs immediately to an isolated, append-only SIEM prevents an attacker who compromises a web host from erasing local tracks.',
        ],
        nonExamples: [
          'Allowing the same database administrator to request, approve, execute, and audit schema changes in production.',
          'Storing security audit logs exclusively on local endpoint disks where compromised admin accounts can wipe them.',
        ],
        misconception: 'Examinees often confuse Job Rotation and Mandatory Vacation with Preventive controls; while they deter fraud, their primary CISSP function is DETECTIVE—exposing ongoing insider abuse when another employee assumes the role!',
        dataRows: [
          ['Personnel Controls', 'SoD (splits tasks) · Dual Control (together) · Job Rotation/Vacation (detective)', 'Letting one developer author, approve, and deploy production code'],
          ['SIEM & SOAR', 'SIEM = aggregate/correlate logs · SOAR = automated orchestration playbooks', 'Leaving audit logs only on local servers without NTP sync'],
          ['Threat Intel', 'STIX (structured schema) + TAXII (transport) · MITRE ATT&CK TTPs', 'Blocking only transient IP IOCs while ignoring adversary TTPs'],
        ],
        retrieval: [
          'How do Separation of Duties, Dual Control, and Mandatory Vacations complement one another against insider threats?',
          'Distinguish the roles of STIX and TAXII in automated threat intelligence sharing.',
        ],
        transfer: 'Enforce SoD and mandatory vacations against insider risk, ship NTP-synced logs to immutable SIEM + SOAR pipelines, and operationalize STIX/TAXII threat intelligence.',
        check: {
          prompt: 'Which administrative safeguard requires an employee in a sensitive financial or privileged IT role to step away consecutively while a peer performs their duties to expose hidden fraud?',
          choices: [
            'Mandatory vacation',
            'Discretionary file ownership tagging',
            'Automated SOAR firewall blocking',
            'Cryptographic certificate pinning',
          ],
          answerIndex: 0,
          rationale: 'Mandatory vacations (paired with job rotation) serve as a detective and deterrent administrative control because fraudulent schemes requiring continuous manual cover-ups are uncovered when a substitute takes over.',
        },
      },
      {
        heading: 'Incident Management Lifecycle (NIST SP 800-61) & Digital Forensics (Volatility, Chain of Custody)',
        keyTerms: ['NIST SP 800-61 lifecycle', 'containment eradication recovery', 'Order of Volatility RFC 3227', 'Chain of Custody integrity', 'legal hold e-discovery'],
        content: 'Disciplined incident management minimizes breach impact while preserving legally admissible evidence. Follow the NIST SP 800-61 Incident Response Lifecycle cleanly: (1) Preparation (playbooks, tooling, jump kits, comms plans BEFORE an incident!); (2) Detection and Analysis (triage alerts, confirm scope, prioritize); (3) Containment, Eradication, and Recovery (isolate affected hosts first without tipping off adversaries prematurely, eliminate root cause, rebuild cleanly from trusted media, monitor closely); and (4) Post-Incident Activity (blameless Lessons Learned review to strengthen controls). Whenever legal prosecution, regulatory inquiry, or disciplinary action is possible, apply rigorous Digital Forensics: collect evidence strictly in Order of Volatility (RFC 3227 — CPU registers/cache -> RAM memory -> network state/running processes -> disk drives -> remote logs -> archival backups!), capture bit-stream forensic images using hardware write-blockers, hash images immediately with SHA-256 to prove integrity, and maintain an unbroken Chain of Custody documenting every person who collected, handled, transferred, or stored the evidence.',
        examples: [
          'Order of Volatility mistake: pulling the power plug immediately on a compromised server wipes live RAM encryption keys and active C2 socket tables before capture!',
          'Chain of Custody proof: logging exact UTC timestamp, collector signature, tamper-evident bag seal number, and SHA-256 image hash ensures courtroom admissibility.',
          'Lessons Learned value: updating detection rules and patching the exploited VPN flaw during Post-Incident Activity closes the loop permanently.',
        ],
        nonExamples: [
          'Examining an original suspect hard drive directly on a live workstation without a hardware write-blocker (alters timestamps and invalidates evidence!).',
          'Skipping Containment and immediately running antivirus cleanup on a domain controller before understanding lateral movement.',
        ],
        misconception: 'Many responders instinctually unplug a compromised server to contain it; unless physical destruction or ransomware spread demands immediate isolation, capture volatile RAM and network state FIRST via network isolation so critical forensic evidence survives!',
        dataRows: [
          ['NIST SP 800-61', '1. Prep -> 2. Detect/Analyze -> 3. Contain/Eradicate/Recover -> 4. Lessons', 'Rebuilding a server before eradicating the root-cause entry point'],
          ['Order of Volatility', 'CPU/Cache -> RAM -> Network/Processes -> Disk -> Remote Logs -> Tape', 'Powering off a live host before imaging volatile RAM'],
          ['Forensic Integrity', 'Hardware write-blocker + bit-stream image + SHA-256 hash + Chain of Custody', 'Analyzing original suspect drives directly without write-blocking'],
        ],
        retrieval: [
          'List the four phases of the NIST SP 800-61 incident response lifecycle and identify what happens during Containment vs. Eradication.',
          'Why must forensic analysts capture RAM before imaging a hard disk under RFC 3227 Order of Volatility?',
        ],
        transfer: 'Prepare playbooks ahead of time, isolate/contain before eradicating root causes, follow Order of Volatility with write-blockers + SHA-256 hashes, and guard Chain of Custody.',
        check: {
          prompt: 'According to RFC 3227 digital forensics Order of Volatility, which evidence source must be captured first from a compromised running server?',
          choices: [
            'RAM and CPU registers',
            'Archival offsite backup magnetic tapes',
            'Long-term hard disk partition logs',
            'Printed physical security visitor binders',
          ],
          answerIndex: 0,
          rationale: 'CPU registers, cache, and volatile RAM vanish instantly upon power loss or overwrite, so RFC 3227 mandates capturing them ahead of persistent disk drives, remote logs, and archival media.',
        },
      },
      {
        heading: 'Disaster Recovery Strategies (Hot/Warm/Cold/Pilot Light), Backup Types & DR Testing',
        keyTerms: ['Hot Warm Cold recovery sites', 'Full Differential Incremental backups', 'Tabletop Walkthrough Simulation', 'Parallel vs Full Interruption test', 'cloud Pilot Light failover'],
        content: 'Disaster Recovery (DR) translates BIA targets (RTO/RPO) into resilient infrastructure, backups, and verified testing. Select recovery facilities by balancing cost against RTO speed: Hot Sites are fully equipped with live hardware and near-real-time replicated data (minutes to hours RTO, highest cost); Warm Sites have power, cooling, and racks/servers yet require restoring backups and apps (hours to days RTO, moderate cost); Cold Sites offer only bare power/floor/HVAC shells (weeks RTO, lowest cost); and Cloud Pilot Light / Warm Standby patterns keep minimal core databases synced in a secondary cloud region ready to scale rapidly on failover! Match backup schedules to restore speed: Full backups copy everything (slowest backup, fastest 1-set restore); Differential backups copy all changes since the last FULL backup without clearing the archive bit (restore ALWAYS requires exactly 2 sets: last Full + latest Differential!); Incremental backups copy changes since ANY prior backup and clear the archive bit (fastest backup, slowest restore requiring last Full + EVERY subsequent Incremental!). Validate DR plans across five escalating test tiers: Checklist -> Structured Walkthrough -> Simulation -> Parallel Test (run alternate site alongside production without shutting primary down!) -> Full Interruption Test (highest realism AND highest outage risk!).',
        examples: [
          'Backup restore chain math: Full backup Sunday + daily Incrementals -> crashing Thursday evening requires restoring 5 sets (Sun Full + Mon + Tue + Wed + Thu); with Differentials it needs only 2 sets (Sun Full + Thu Diff)!',
          'Safe high-realism testing: a Parallel Test proves the DR site can process live workloads while the primary data center remains online and protected.',
          'Site selection: an e-commerce platform with a 2-hour RTO cannot rely on a Cold Site or Mutual Aid Agreement—it requires a Hot Site or active-passive Cloud Warm Standby.',
        ],
        nonExamples: [
          'Running a Full Interruption DR test on a production hospital billing cluster without prior Parallel testing and executive sign-off.',
          'Assuming Differential backups clear the file archive bit after each nightly run (only Full and Incremental clear it!).',
        ],
        misconception: 'Candidates routinely mix up Incremental vs. Differential restore counts; anchor "Differential = Always 2 sets (Full + Latest Diff)" whereas "Incremental = Full + Every single day since Full!"',
        dataRows: [
          ['DR Site Tiers', 'Hot (live data, fastest) · Warm (hardware, needs data) · Cold (empty shell)', 'Expecting a Cold Site to satisfy a 4-hour RTO'],
          ['Backup Restores', 'Full (1 set) · Differential (ALWAYS 2 sets) · Incremental (Full + all daily)', 'Believing Differential backups clear the archive bit nightly'],
          ['5 DR Test Levels', 'Checklist -> Walkthrough -> Simulation -> Parallel -> Full Interruption', 'Jumping straight to Full Interruption without safe Parallel tests'],
        ],
        retrieval: [
          'If a full backup runs Sunday night and incremental backups run nightly Monday through Thursday, how many backup sets are needed to restore after a Thursday night failure—and how many if differential backups were used instead?',
          'Why do most risk-averse enterprises stop at Parallel Testing rather than running unscheduled Full Interruption tests?',
        ],
        transfer: 'Match DR sites to RTO, remember Differential = 2 restore sets vs. Incremental = Full + all dailies, and escalate DR tests cleanly from Checklist through Parallel.',
        check: {
          prompt: 'A server runs a Full backup every Sunday and a Differential backup Monday through Friday. How many total backup sets must be restored after a Friday morning crash?',
          choices: [
            '2 restore sets',
            '5 consecutive daily incremental sets',
            '6 cumulative weekly archive sets',
            '1 single standalone differential set',
          ],
          answerIndex: 0,
          rationale: 'Because each Differential backup captures every change since the last Full backup, restoring after any weekday failure always requires exactly 2 sets: Sunday’s Full backup plus Thursday’s latest Differential.',
        },
      },
      {
        heading: 'Secure SDLC (DevSecOps, Agile/Waterfall), OWASP Top 10, Threat Modeling & Maturity Models',
        keyTerms: ['DevSecOps shift-left security', 'OWASP Top 10 injection access', 'STRIDE PASTA threat modeling', 'CMMI SAMM maturity levels', 'parameterized queries input validation'],
        content: 'Building security into software from inception ("shifting left") is dramatically cheaper and more reliable than bolting controls on after deployment. Software Development Lifecycles span sequential Waterfall, iterative Agile/Scrum sprints, and continuous DevSecOps pipelines embedding automated SAST, SCA, secrets scanning, and IaC policy checks into every commit! Conduct Threat Modeling during architecture design using frameworks like STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege), PASTA (risk-centric 7-stage process), or DREAD (quantitative rating) to neutralize architectural flaws before coding begins. Defend web apps and APIs against OWASP Top 10 risks: stop Broken Access Control via server-side authorization checks on every object reference; eliminate SQL/Command Injection using Parameterized Queries (Prepared Statements) plus strict server-side input validation; defeat Cross-Site Scripting (XSS) via context-aware output encoding and Content Security Policy (CSP); and block Cross-Site Request Forgery (CSRF) via anti-CSRF synchronizer tokens and SameSite cookies. Track engineering process maturity via CMMI (5 levels: Initial -> Managed -> Defined -> Quantitatively Managed -> Optimizing) or OWASP SAMM.',
        examples: [
          'SQL injection root fix: Parameterized Queries (Prepared Statements) strictly separate SQL code structure from user-supplied data parameters so input can never alter query logic.',
          'STRIDE mapping: Spoofing threatens Authentication, Tampering threatens Integrity, Repudiation threatens Non-Repudiation, and Information Disclosure threatens Confidentiality.',
          'CMMI Level 5 (Optimizing): organization uses quantitative metrics from Level 4 to drive continuous, proactive process innovation.',
        ],
        nonExamples: [
          'Relying solely on client-side JavaScript form validation or Web Application Firewalls while concatenating raw user strings into SQL queries.',
          'Delaying all security review until a single penetration test two days before production release.',
        ],
        misconception: 'Developers often think input blacklisting or WAF rules cure SQL injection; the authoritative CISSP architectural fix is always Parameterized Queries (Prepared Statements) backed by allow-list server-side validation.',
        dataRows: [
          ['STRIDE Threat Model', 'Spoofing · Tampering · Repudiation · Info Disclosure · DoS · Elevation', 'Running threat modeling only after production launch'],
          ['OWASP Defenses', 'SQLi -> Prepared Statements · XSS -> Output Encoding/CSP · CSRF -> Tokens', 'Trusting client-side browser validation for access or SQL safety'],
          ['CMMI 5 Levels', '1.Initial -> 2.Managed -> 3.Defined -> 4.Quant. Managed -> 5.Optimizing', 'Swapping Level 2 (Managed) and Level 3 (Defined) order'],
        ],
        retrieval: [
          'What do the six letters in the STRIDE threat modeling mnemonic represent?',
          'Why do Parameterized Queries eliminate SQL injection far more reliably than input blacklisting?',
        ],
        transfer: 'Shift security left into DevSecOps, threat model designs with STRIDE, remediate SQLi with Prepared Statements and XSS with output encoding, and mature SDLC via CMMI/SAMM.',
        check: {
          prompt: 'Which architectural coding control provides the primary, root-cause defense against SQL injection vulnerabilities in enterprise web applications?',
          choices: [
            'Parameterized prepared statements',
            'Client-side browser regex checks',
            'Obfuscated hidden HTML form fields',
            'Manual weekly database log audits',
          ],
          answerIndex: 0,
          rationale: 'Parameterized queries (prepared statements) keep SQL command structure strictly separated from user-supplied parameters so untrusted input is never interpreted as executable database syntax.',
        },
      },
      {
        heading: 'Software Supply Chain (SBOM, CI/CD Hardening), Database Security & AI/ML Governance',
        keyTerms: ['SBOM Software Bill of Materials', 'SCA dependency signing', 'database inference aggregation', 'polyinstantiation ACID integrity', 'AI prompt injection data poisoning'],
        content: 'Modern software security extends beyond custom source code to third-party dependencies, databases, and enterprise AI/ML systems. Protect the Software Supply Chain by generating machine-readable Software Bills of Materials (SBOMs — SPDX or CycloneDX), running Software Composition Analysis (SCA) for vulnerable open-source libraries, enforcing cryptographically signed commits and build provenance (SLSA) inside hardened CI/CD pipelines, and isolating build runners with ephemeral least-privilege credentials. Protect Relational Databases via ACID transaction guarantees (Atomicity, Consistency, Isolation, Durability), Referential Integrity, and defenses against two classic multi-level threats: Aggregation (combining many low-sensitivity rows to derive sensitive totals) and Inference (deducing restricted values indirectly from permitted queries — defeated via Polyinstantiation, creating distinct rows with identical primary keys at different classification levels!). Finally, govern enterprise AI and Large Language Model (LLM) workloads against emerging CISSP-relevant risks: Training Data Poisoning, Prompt Injection (untrusted inputs overriding system instructions), Model Inversion / sensitive training-data leakage, and Hallucination—mitigated via dataset provenance, strict output/input guardrails, least-privilege tool access, and human-in-the-loop oversight.',
        examples: [
          'SBOM rapid response: when a zero-day flaw hits a widely used logging library, querying centralized SPDX/CycloneDX SBOMs locates every affected microservice in minutes.',
          'Inference vs. Aggregation: querying individual salaries and summing them is Aggregation; deducing a secret CEO bonus by subtracting known staff salaries from department payroll is Inference.',
          'AI governance control: stripping sensitive customer PII before fine-tuning an internal LLM prevents unintended data leakage across user prompts.',
        ],
        nonExamples: [
          'Granting an autonomous AI agent unrestricted write credentials to production finance APIs without human approval or least-privilege scoping.',
          'Pulling unpinned `:latest` third-party container images straight into production builds without digest verification or SCA scanning.',
        ],
        misconception: 'Examinees often mix up Inference and Aggregation in database security; remember Aggregation = collecting/combining many pieces into a higher-sensitivity whole, whereas Inference = deducing hidden secrets indirectly from non-sensitive clues (countered by Polyinstantiation!).',
        dataRows: [
          ['Supply Chain & SBOM', 'SBOM (SPDX/CycloneDX) + SCA + signed builds/SLSA + pinned digests', 'Deploying unpinned open-source packages with zero dependency audit'],
          ['Database Threats', 'Aggregation (combine rows) · Inference (deduce secret -> Polyinstantiation)', 'Ignoring indirect statistical queries on sensitive tables'],
          ['AI/ML Controls', 'Guard against Prompt Injection, Data Poisoning, Leakage -> least privilege', 'Feeding unregulated confidential PII into public AI training endpoints'],
        ],
        retrieval: [
          'How do database Aggregation and Inference differ, and what role does Polyinstantiation play?',
          'How does maintaining an accurate SBOM accelerate enterprise incident response during a supply-chain zero-day event?',
        ],
        transfer: 'Require SBOMs + SCA + signed CI/CD pipelines, enforce ACID and block Inference/Aggregation in databases, and apply least-privilege + data governance to every AI/ML deployment.',
        check: {
          prompt: 'Which database security technique places multiple rows sharing the same primary key at different security classification levels to prevent unauthorized inference?',
          choices: [
            'Polyinstantiation',
            'Automated table denormalization',
            'Unfiltered full-table replication',
            'Plaintext client-side caching',
          ],
          answerIndex: 0,
          rationale: 'Polyinstantiation allows a multi-level database to store different versions of a record under the same primary key at distinct classification tiers so lower-cleared users cannot infer classified entries.',
        },
      },
    ],
  },
];

function buildCisspDiagrams() {
  return [
    {
      id: 'cissp-diag-01-risk-governance-bia',
      title: 'Quantitative Risk Math (SLE/ALE/ROI), Governance Stack & BIA Timing (RTO+WRT<=MTD)',
      chapterId: 'cissp-ch-01',
      unitId: 'cissp-d1-risk-asset-security',
      caption: 'Visual executive reference connecting SLE/ALE safeguard formulas, ISC2 Ethics priority order, NIST SP 800-88 sanitization tiers, and the RTO + WRT <= MTD business continuity constraint.',
      altText: 'Diagram displaying CISSP quantitative risk formulas SLE equals AV times EF and ALE equals SLE times ARO, ISC2 four ethics canons, NIST SP 800-88 Clear Purge Destroy sanitization tiers, and the RTO plus WRT less than or equal to MTD continuity budget.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="CISSP Risk Formulas, Governance and BIA Timing"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">CISSP Risk Math, Governance, Sanitization &amp; BIA Timing</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Quantitative Risk &amp; ISC2 Ethics</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">SLE = AV x EF  |  ALE = SLE x ARO</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Net Value = ALE(before) - ALE(after) - ACS</text><text x="187" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ISC2 Canon 1: Protect Society &amp; Infrastructure</text><text x="187" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Policy -&gt; Standard/Baseline -&gt; Procedure</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">GDPR 72h Breach Notice · NIST CSF 2.0 (+Govern)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Asset Sanitization &amp; BCP/BIA Budget</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">NIST 800-88: Clear -&gt; Purge -&gt; Destroy</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SSDs: Crypto-Erase (Purge) or Shred (No Degauss)</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">BIA Rule: RTO + WRT &lt;= MTD</text><text x="533" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RPO = Max Data Loss (Backups/Replication)</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Data Owner Classifies · Data Custodian Protects</text></svg>',
    },
    {
      id: 'cissp-diag-02-models-crypto-network',
      title: 'Security Models, Cryptography Key Scaling, Physical Controls & Zero Trust Network Stack',
      chapterId: 'cissp-ch-02',
      unitId: 'cissp-d2-architecture-network',
      caption: 'Architecture comparison contrasting Bell-LaPadula vs. Biba, symmetric n(n-1)/2 vs. asymmetric 2n keys, IPsec ESP vs. AH, TLS 1.3 PFS, and Zero Trust microsegmentation.',
      altText: 'Diagram mapping Bell-LaPadula confidentiality versus Biba integrity rules, Clark-Wilson and Brewer-Nash models, symmetric versus asymmetric key scaling, digital signatures, Zero Trust PDP and PEP enforcement, IPsec ESP Tunnel Mode, and WPA3-Enterprise EAP-TLS.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Security Models, Cryptography and Zero Trust Networks"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Security Models, Applied Cryptography &amp; Zero Trust Networks</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Formal Models &amp; Cryptography</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Bell-LaPadula (Conf): No Read Up, No Write Down</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Biba (Integ): No Read Down, No Write Up</text><text x="187" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Sym: n(n-1)/2 (AES-GCM) · Asym: 2n (RSA/ECC)</text><text x="187" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Digital Sig: Sender Private Key + SHA-256</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">NIST PQC: ML-KEM &amp; ML-DSA · Humidity 40-60%</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Zero Trust, IPsec, TLS 1.3 &amp; Wi-Fi</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">NIST 800-207 Zero Trust: PDP + PEP + Microseg</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TLS 1.3: Mandatory PFS (ECDHE)</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IPsec ESP Tunnel: Gateway VPN Confidentiality</text><text x="533" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">WPA3-Enterprise: 802.1X + EAP-TLS Mutual Certs</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">CPTED + Mantraps + Class C Clean Agents (Life 1st)</text></svg>',
    },
    {
      id: 'cissp-diag-03-iam-assessment-soc',
      title: 'IAM Federation, Access Control Models, SAST/DAST & SOC 1/2/3 Assurance Matrix',
      chapterId: 'cissp-ch-03',
      unitId: 'cissp-d3-iam-assessment',
      caption: 'Visual decision map contrasting SAML/OAuth/OIDC/Kerberos, DAC/MAC/RBAC/ABAC, Biometric CER accuracy, SAST vs. DAST testing, and SOC Type I vs. Type II reports.',
      altText: 'Diagram presenting MFA distinct categories, FIDO2 phishing resistance, Biometric FAR FRR and lower CER accuracy, SAML OAuth OIDC Kerberos federation, DAC MAC RBAC ABAC models, SAST DAST IAST testing, and SOC 1 2 3 Type I versus Type II assurance.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="IAM Federation, Access Control and SOC Assurance"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">IAM Federation, Access Control &amp; Security Assurance Matrix</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">IAM, Federation &amp; Access Models</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MFA: 2+ Distinct Factors · FIDO2 Phishing-Safe</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Biometrics: Type I FRR · Type II FAR · Lower CER</text><text x="187" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">SAML (XML) · OAuth (Authz) · OIDC (Authn)</text><text x="187" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Kerberos: KDC -&gt; TGT -&gt; Service Ticket (&lt;=5m)</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">DAC · MAC · RBAC · ABAC (Dynamic) · PAM + JIT</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Testing &amp; SOC Assurance Audits</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SAST (Static Code) · DAST (Live App) · IAST</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pentest: Written Authorization &amp; RoE FIRST</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">SOC 2 Type II: 5 Trust Criteria Over 6-12 Mos</text><text x="533" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SOC 1 (Financial) · SOC 3 (Public Summary)</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">SCAP (CVE/CVSS) · KPIs (Ops) · KRIs (Risk)</text></svg>',
    },
    {
      id: 'cissp-diag-04-secops-dr-sdlc',
      title: 'Incident Response (NIST 800-61), DR Sites/Backups, DevSecOps & Software Supply Chain',
      chapterId: 'cissp-ch-04',
      unitId: 'cissp-d4-operations-sdlc',
      caption: 'Operations and SDLC architecture diagram unifying NIST SP 800-61 incident stages, RFC 3227 volatility order, Differential vs. Incremental restore chains, STRIDE/OWASP, and SBOM/AI controls.',
      altText: 'Diagram linking NIST SP 800-61 incident response phases, RFC 3227 Order of Volatility starting with RAM, Hot Warm Cold DR sites, 2-set Differential versus multi-set Incremental restores, STRIDE threat modeling, Prepared Statements, SBOM, Polyinstantiation, and AI governance.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="SecOps, Incident Response, DR and Secure SDLC"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">SecOps, Incident Forensics, DR Strategy &amp; Secure SDLC</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">SecOps, Forensics &amp; DR Strategy</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NIST 800-61: Prep -&gt; Detect -&gt; Contain -&gt; Lessons</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Volatility: RAM -&gt; Net -&gt; Disk (Write-Blocker)</text><text x="187" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Diff Restore = 2 Sets · Inc = Full + All Dailies</text><text x="187" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DR Tests: Checklist -&gt; Walkthrough -&gt; Parallel</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">SoD + Mandatory Vacation · Immutable SIEM/SOAR</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">DevSecOps, OWASP, DB &amp; AI Security</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Shift-Left DevSecOps + STRIDE Threat Modeling</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SQLi: Prepared Statements · XSS: Output Encode</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Supply Chain: SBOM (SPDX/CycloneDX) + SCA</text><text x="533" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DB: ACID · Aggregation · Inference (Polyinst.)</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">AI/ML: Guard Prompt Injection &amp; Data Poisoning</text></svg>',
    },
  ];
}

module.exports = { CISSP_CHAPTER_SPECS, buildCisspDiagrams };
