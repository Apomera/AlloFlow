'use strict';

// Study Layers for ISC2 CISSP (`isc2-cissp-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored CISSP leadership workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms (3 x 100-item CAT simulations).

const { CISSP_UNITS, CISSP_TOPICS } = require('./isc2_cissp_blueprint.cjs');

function buildCisspStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cissp-qr-01',
      unitId: CISSP_UNITS[0].id,
      title: 'Cluster 1 Quick Reference: Governance, Risk Formulas (SLE/ALE), Privacy & BIA Timing',
      formulas: [
        'SLE = Asset Value (AV) × Exposure Factor (EF)  |  ALE = SLE × Annualized Rate of Occurrence (ARO)',
        'Net Safeguard Benefit = ALE_before - ALE_after - Annual Cost of Safeguard (ACS)  [Reject economically if < $0]',
        'BIA Continuity Constraint: RTO (IT Restore) + WRT (Verify/Resume) <= MTD (Maximum Tolerable Downtime)',
        'Availability % = MTBF / (MTBF + MTTR)  |  99.9% = 525.6 min/yr · 99.99% = 52.6 min/yr · 99.999% = 5.3 min/yr',
        'NIST SP 800-88 Sanitization: Clear (overwrite) -> Purge (degauss HDD / crypto-erase SSD) -> Destroy (shred)',
      ],
      decisionRules: [
        'ISC2 Ethics Priority: 1. Protect society & infrastructure -> 2. Act honorably/legally -> 3. Diligent service -> 4. Advance profession.',
        'Data Owner classifies and approves access; Data Custodian enforces technical backups/controls; GDPR Controller decides vs. Processor executes.',
        'GDPR mandates 72-hour breach reporting to the Lead Supervisory Authority; PCI-DSS is a contractual standard, not a federal statute.',
      ],
      cautions: [
        'NEVER pick Degaussing to sanitize Solid-State Drives (SSDs)—use Cryptographic Erase (Purge) or physical Destruction.',
        'Senior management retains ultimate accountability for residual risk acceptance—cyber insurance transfers cost, not accountability.',
      ],
    },
    {
      id: 'cissp-qr-02',
      unitId: CISSP_UNITS[1].id,
      title: 'Cluster 2 Quick Reference: Security Models, Crypto Scaling, Physical/CPTED & Zero Trust',
      formulas: [
        'Symmetric Key Scaling = n(n - 1) / 2  |  Asymmetric Key Scaling = 2n  [Crossover at n = 5 users -> 10 keys each]',
        'Birthday Hash Collision Bound = 2^(n / 2)  |  SHA-256 = 2^128 · Keyspace grows 2^k times when adding k bits',
        'Bell-LaPadula (Confidentiality): No Read Up, No Write Down  |  Biba (Integrity): No Read Down, No Write Up',
        'Physical Specs: Humidity 40%–60% (low=ESD, high=corrosion) · Fence >= 8 ft deterrent · Lighting 2 fc @ 8 ft',
        'IPsec: AH = Auth/Integrity ONLY (no encrypt) · ESP = Confidentiality + Integrity (Tunnel Mode for gateway VPNs)',
      ],
      decisionRules: [
        'Human Life Safety ALWAYS comes first: emergency exits must fail-safe; use Clean Agents (FM-200/Inergen), never CO2 flooding, in occupied rooms.',
        'Encrypt confidentiality with RECIPIENT public key; sign for non-repudiation with SENDER private key over SHA-256/3.',
        'Enforce NIST SP 800-207 Zero Trust (PDP/PEP + microsegmentation), TLS 1.3 mandatory PFS, and WPA3-Enterprise EAP-TLS + 802.1X NAC.',
      ],
      cautions: [
        'Do not rely on AES-ECB mode (leaks plaintext patterns), hidden SSIDs, or MAC filtering as enterprise security controls.',
        'DNSSEC provides cryptographic zone integrity and origin authentication ONLY—use DoH or DoT for query confidentiality.',
      ],
    },
    {
      id: 'cissp-qr-03',
      unitId: CISSP_UNITS[2].id,
      title: 'Cluster 3 Quick Reference: IAM Federation, Biometrics, Access Models & SOC Assurance',
      formulas: [
        'Biometrics: FRR = Type I (false reject) · FAR = Type II (false accept — higher security risk) · Lower CER = More Accurate',
        'MFA = >= 2 DISTINCT Categories: Type 1 Knowledge · Type 2 Possession · Type 3 Inherence (FIDO2 resists phishing)',
        'Federation: SAML 2.0 (XML browser SSO) · OAuth 2.0 (Authorization tokens) · OIDC (Authentication JWT on OAuth)',
        'Kerberos: KDC (AS + TGS) -> TGT -> Service Ticket · Symmetric keys + mandatory NTP clock skew <= 5 minutes',
        'CVSS v3.1 Severity: Low 0.1–3.9 · Medium 4.0–6.9 · High 7.0–8.9 · Critical 9.0–10.0  [Prioritize w/ KEV + exposure]',
      ],
      decisionRules: [
        'Access Models: DAC (owner ACL) · MAC (non-overrideable labels) · RBAC (job roles) · RuBAC (global rules) · ABAC (dynamic attributes).',
        'Never initiate Penetration Testing without signed written Executive Authorization and explicit Rules of Engagement (RoE).',
        'SOC 1 = Financial ICFR · SOC 2 = 5 Trust Criteria under NDA · SOC 3 = Public seal | Type I = 1-day design · Type II = 6–12 mo operation.',
      ],
      cautions: [
        'Never treat two passwords (or password + trivia question) as MFA, or use raw OAuth 2.0 alone for end-user authentication.',
        'Never accept a public SOC 3 seal or point-in-time Type I snapshot when a regulated SaaS vendor needs SOC 2 Type II assurance.',
      ],
    },
    {
      id: 'cissp-qr-04',
      unitId: CISSP_UNITS[3].id,
      title: 'Cluster 4 Quick Reference: Incident Forensics, DR/Backups, DevSecOps & Supply Chain/AI',
      formulas: [
        'NIST SP 800-61 IR: 1. Preparation -> 2. Detection & Analysis -> 3. Containment, Eradication & Recovery -> 4. Post-Incident',
        'RFC 3227 Volatility Order: CPU/Cache -> RAM -> Network/Processes -> Disk -> Remote Logs -> Archival Tapes',
        'Backup Restore Sets: Full = 1 · Differential = ALWAYS 2 (Full + Latest Diff) · Incremental = 1 + Every Daily Incremental',
        'RAID Usable Space: RAID-1 = 50% · RAID-5 = (N - 1) × Disk · RAID-6 = (N - 2) × Disk · RAID-10 = (N / 2) × Disk',
        'CMMI 5 Levels: 1. Initial -> 2. Managed -> 3. Defined -> 4. Quantitatively Managed -> 5. Optimizing',
      ],
      decisionRules: [
        'DR Tests (safest to riskiest): Checklist -> Walkthrough -> Simulation -> Parallel (live without stopping primary) -> Full Interruption.',
        'OWASP Root Fixes: SQLi -> Parameterized Prepared Statements · XSS -> Context Output Encoding + CSP · CSRF -> Anti-CSRF Tokens + SameSite.',
        'Software Supply Chain & AI: Mandate SPDX/CycloneDX SBOM + SCA + signed builds; defend AI against Prompt Injection and Data Poisoning.',
      ],
      cautions: [
        'Do not unplug a compromised live server prematurely before preserving volatile RAM via network isolation and write-blockers.',
        'Remember Database Inference (deducing hidden secrets -> Polyinstantiation) vs. Aggregation (combining many low-tier rows).',
      ],
    },
  ];

  const glossary = [
    { term: 'Due Diligence vs. Due Care', definition: 'Due diligence is researching and continuously assessing risks and obligations, whereas due care is taking prudent, reasonable action to implement and sustain controls.', unitId: CISSP_UNITS[0].id },
    { term: 'Single Loss Expectancy (SLE)', definition: 'Expected monetary loss from a single occurrence of a specific threat against an asset, computed as Asset Value (AV) multiplied by Exposure Factor (EF).', unitId: CISSP_UNITS[0].id },
    { term: 'Annualized Loss Expectancy (ALE)', definition: 'Expected yearly financial loss from a threat, computed as Single Loss Expectancy (SLE) multiplied by Annualized Rate of Occurrence (ARO).', unitId: CISSP_UNITS[0].id },
    { term: 'Delphi Technique', definition: 'Anonymous iterative expert consensus facilitation method used in qualitative risk assessment to prevent executive dominance and groupthink.', unitId: CISSP_UNITS[0].id },
    { term: 'Data Owner vs. Data Custodian', definition: 'The Data Owner (business leader) classifies information and approves access rules, while the Data Custodian (IT/security) enforces technical protections and backups.', unitId: CISSP_UNITS[0].id },
    { term: 'NIST SP 800-88 Sanitization', definition: 'Federal media sanitization standard classifying disposal methods into Clear (logical overwrite), Purge (degaussing HDDs or crypto-erasing SSDs), and Destroy (physical shredding).', unitId: CISSP_UNITS[0].id },
    { term: 'Maximum Tolerable Downtime (MTD)', definition: 'The absolute maximum duration a critical business process can remain unavailable before irreversible organizational harm occurs; must satisfy RTO + WRT <= MTD.', unitId: CISSP_UNITS[0].id },
    { term: 'Recovery Point Objective (RPO)', definition: 'Maximum acceptable interval of data loss measured backward in time during a disaster, dictating backup frequency or replication synchronicity.', unitId: CISSP_UNITS[0].id },
    { term: 'Bell-LaPadula Model', definition: 'Formal state-machine confidentiality model enforcing Simple Security ("no read up") and Star (*)-Property ("no write down") across multilevel clearances.', unitId: CISSP_UNITS[1].id },
    { term: 'Biba Integrity Model', definition: 'Formal integrity lattice model protecting high-integrity data from untrusted corruption via Simple Integrity ("no read down") and Star (*)-Integrity ("no write up").', unitId: CISSP_UNITS[1].id },
    { term: 'Clark-Wilson Model', definition: 'Commercial integrity model ensuring Constrained Data Items are altered strictly through audited Well-Formed Transactions paired with Separation of Duties.', unitId: CISSP_UNITS[1].id },
    { term: 'Brewer-Nash (Chinese Wall) Model', definition: 'Dynamic conflict-of-interest access model restricting subjects from accessing datasets of competing clients once they view one client in a conflict class.', unitId: CISSP_UNITS[1].id },
    { term: 'Reference Monitor', definition: 'Abstract operating-system access-mediation concept (implemented by the Security Kernel inside the TCB) that is tamperproof, always invoked, and verifiable.', unitId: CISSP_UNITS[1].id },
    { term: 'Post-Quantum Cryptography (PQC)', definition: 'Quantum-resistant cryptographic algorithms standardized by NIST (including ML-KEM and ML-DSA) designed to replace RSA and ECC against Shor’s algorithm.', unitId: CISSP_UNITS[1].id },
    { term: 'CPTED', definition: 'Crime Prevention Through Environmental Design — physical security methodology using natural surveillance, natural access control, and territorial reinforcement.', unitId: CISSP_UNITS[1].id },
    { term: 'Zero Trust Architecture (NIST SP 800-207)', definition: 'Network security paradigm eliminating implicit location-based trust in favor of continuous explicit verification via Policy Decision Points (PDPs) and Policy Enforcement Points (PEPs).', unitId: CISSP_UNITS[1].id },
    { term: 'Crossover Error Rate (CER / EER)', definition: 'Biometric accuracy point where False Acceptance Rate (Type II) equals False Rejection Rate (Type I); a lower CER indicates a more accurate biometric device.', unitId: CISSP_UNITS[2].id },
    { term: 'FIDO2 / WebAuthn', definition: 'Phishing-resistant public-key authentication standard cryptographically binding login challenges to exact TLS browser origins to defeat adversary-in-the-middle proxies.', unitId: CISSP_UNITS[2].id },
    { term: 'OAuth 2.0 vs. OpenID Connect (OIDC)', definition: 'OAuth 2.0 provides delegated API authorization via scoped tokens, whereas OpenID Connect layers standardized JWT user authentication cleanly on top of OAuth 2.0.', unitId: CISSP_UNITS[2].id },
    { term: 'Attribute-Based Access Control (ABAC)', definition: 'Dynamic authorization model evaluating fine-grained policies over user, device, resource, action, and environmental attributes (such as geolocation and time).', unitId: CISSP_UNITS[2].id },
    { term: 'Just-In-Time (JIT) Privileged Access', definition: 'PAM architecture eliminating standing administrative privileges by granting time-boxed, ticket-approved, audited ephemeral elevation strictly when needed.', unitId: CISSP_UNITS[2].id },
    { term: 'SAST / DAST / IAST', definition: 'Complementary application testing: SAST analyzes static source code, DAST probes live apps externally, and IAST instruments running code to fuse both views.', unitId: CISSP_UNITS[2].id },
    { term: 'SOC 2 Type II Report', definition: 'Independent CPA attestation under NDA evaluating a service provider’s five Trust Services Criteria for operating effectiveness over a sustained 6-to-12-month period.', unitId: CISSP_UNITS[2].id },
    { term: 'Separation of Duties vs. Dual Control', definition: 'Separation of Duties splits sequential high-risk steps across different roles, whereas Dual Control requires two authorized people simultaneously for one sensitive action.', unitId: CISSP_UNITS[3].id },
    { term: 'Order of Volatility (RFC 3227)', definition: 'Forensic evidence collection sequence prioritizing most ephemeral artifacts first: CPU/cache -> RAM -> network/processes -> local disk -> remote logs -> archival media.', unitId: CISSP_UNITS[3].id },
    { term: 'Chain of Custody', definition: 'Continuous chronological forensic record proving who collected, handled, transferred, analyzed, and stored evidence—preserving courtroom admissibility.', unitId: CISSP_UNITS[3].id },
    { term: 'Parallel DR Test', definition: 'High-realism disaster recovery test running live or mirrored workloads on the alternate recovery site alongside production without shutting down the primary site.', unitId: CISSP_UNITS[3].id },
    { term: 'STRIDE Threat Modeling', definition: 'Architectural threat taxonomy systematically assessing Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege.', unitId: CISSP_UNITS[3].id },
    { term: 'Software Bill of Materials (SBOM)', definition: 'Machine-readable inventory (SPDX or CycloneDX) listing all direct and transitive third-party components inside software to accelerate supply-chain vulnerability response.', unitId: CISSP_UNITS[3].id },
    { term: 'Polyinstantiation', definition: 'Multi-level database security control storing distinct rows sharing the same primary key at different classification levels to prevent unauthorized inference.', unitId: CISSP_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cissp-pb-01',
      unitId: CISSP_UNITS[0].id,
      title: 'Zero-Error Quantitative Risk Math, Residual Risk & NIST SP 800-88 Media Disposal',
      misconception: 'Comparing safeguard cost directly against ALE_before (ignoring ALE_after), thinking insurance removes accountability, or picking degaussing for SSDs.',
      remediationSteps: [
        'Compute SLE = AV × EF, then ALE = SLE × ARO, and evaluate Net Benefit = ALE_before - ALE_after - ACS strictly before recommending a control economically.',
        'Verify media physics under NIST SP 800-88: Degaussing works ONLY on magnetic HDDs/tapes—use Cryptographic Erase (Purge) or physical shredding (Destroy) for SSDs and cloud.',
        'Confirm BIA survival math: RTO + WRT must be less than or equal to MTD, while RPO governs maximum backward data-loss interval.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'cissp-pb-02',
      unitId: CISSP_UNITS[1].id,
      title: 'Pinning Formal Security Models, Asymmetric Keys & Symmetric vs. PKI Scaling',
      misconception: 'Inverting Bell-LaPadula and Biba rules, or signing digital documents with a recipient’s public key instead of the sender’s private key.',
      remediationSteps: [
        'Lock Bell-LaPadula = Confidentiality (No Read Up, No Write Down) vs. Biba = Integrity (No Read Down, No Write Up), plus Clark-Wilson (well-formed tx) and Brewer-Nash (conflict walls).',
        'Separate key direction cleanly: Recipient Public Key = Confidentiality; Sender Private Key over SHA-256 = Digital Signature (integrity + authentication + non-repudiation).',
        'Verify key scaling math: Symmetric = n(n - 1) / 2 vs. Asymmetric = 2n (crossover at n = 5 users), and migrate RSA/ECC plans toward NIST PQC (ML-KEM / ML-DSA).',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 3), ...byTopic('2.2').slice(0, 3)],
    },
    {
      id: 'cissp-pb-03',
      unitId: CISSP_UNITS[1].id,
      title: 'Separating Life-Safety Physical Rules, IPsec AH vs. ESP & Zero Trust Defenses',
      misconception: 'Choosing CO2 flooding in occupied rooms, selecting IPsec AH when confidentiality is required, or treating DNSSEC as query encryption.',
      remediationSteps: [
        'Apply Human Life Safety first on every physical scenario: fail-safe fire exits, Clean Agents (FM-200/Inergen) in occupied rooms, Pre-Action dry sprinklers, and 40–60% HVAC humidity.',
        'Remember IPsec AH gives authentication/integrity ONLY—always choose IPsec ESP Tunnel Mode for confidential gateway-to-gateway VPNs and TLS 1.3 for mandatory PFS.',
        'Reject hidden SSIDs/MAC lists in favor of WPA3-Enterprise EAP-TLS + 802.1X NAC, and distinguish DNSSEC (signing integrity) from DoH/DoT (confidentiality).',
      ],
      practiceItemIds: [...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(0, 2), ...byTopic('2.5').slice(0, 2)],
    },
    {
      id: 'cissp-pb-04',
      unitId: CISSP_UNITS[2].id,
      title: 'Mastering Biometrics (Type I/II/CER), OAuth vs. OIDC & Access Control Models',
      misconception: 'Swapping FAR and FRR error types, calling raw OAuth 2.0 an authentication protocol, or confusing RBAC, RuBAC, and ABAC.',
      remediationSteps: [
        'Anchor Type I = FRR (false reject, usability friction) vs. Type II = FAR (false accept, security breach) and always choose the biometric scanner with the LOWER CER.',
        'Distinguish federation cleanly: SAML 2.0 (XML browser SSO), OAuth 2.0 (delegated authorization), OIDC (JWT authentication on OAuth), Kerberos (symmetric tickets + <= 5m NTP).',
        'Map Owner -> DAC, Non-Overrideable Labels -> MAC, Job Titles -> RBAC, Global Firewall/Time Rules -> RuBAC, Dynamic Zero Trust Context -> ABAC + PAM/JIT.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2)],
    },
    {
      id: 'cissp-pb-05',
      unitId: CISSP_UNITS[2].id,
      title: 'Distinguishing SAST/DAST/IAST, Pentest RoE & SOC 1/2/3 Type I vs. Type II Audits',
      misconception: 'Accepting a public SOC 3 seal or SOC 2 Type I snapshot as proof of sustained vendor security, or ranking patches purely by raw CVSS score.',
      remediationSteps: [
        'Require written executive Authorization and signed Rules of Engagement (RoE) before any penetration test, and layer SAST (static) with DAST (runtime) and IAST.',
        'Apply the SOC grid: SOC 1 (Financial ICFR), SOC 2 (5 Trust Criteria under NDA), SOC 3 (public marketing); Type I (1-day design) vs. Type II (6–12 mo operating effectiveness).',
        'Prioritize remediation by combining CVSS with active exploitation (KEV) and internet exposure, and brief boards with operational KPIs plus forward-looking KRIs.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'cissp-pb-06',
      unitId: CISSP_UNITS[3].id,
      title: 'Executing Forensics Order of Volatility, Backup Math, OWASP Fixes & AI/DB Defenses',
      misconception: 'Pulling the plug on a live compromised server, mixing up Incremental vs. Differential restore chains, or confusing Database Aggregation with Inference.',
      remediationSteps: [
        'Follow RFC 3227 volatility (RAM/network before disk) using network isolation, hardware write-blockers, SHA-256 bit-stream hashes, and unbroken Chain of Custody.',
        'Memorize restore chains: Differential = ALWAYS 2 sets (Full + Latest Diff); Incremental = Full + EVERY daily incremental; escalate DR tests up to safe Parallel Tests.',
        'Apply root SDLC fixes (Prepared Statements for SQLi, Output Encoding + CSP for XSS, SBOM + SCA for supply chain, Polyinstantiation for Inference, least-privilege guardrails for AI).',
      ],
      practiceItemIds: [...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cissp-ws-01-risk-bia-sanitization',
      title: 'Workshop 1: Quantitative Risk Justification, GDPR 72h Breach Response & SSD Sanitization Brief',
      chapterId: 'cissp-ch-01',
      unitId: CISSP_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'As CISO of a multinational healthcare SaaS firm, you present three urgent decisions to the Audit Committee: (1) A $600,000 billing cluster has a 40% Exposure Factor and faces a severe outage once every 4 years; Vendor X offers a $35,000/year safeguard lowering ALE to $15,000; (2) An EU customer database breach was confirmed 18 hours ago and IT proposes degaussing 30 retired NVMe SSDs from the decommissioned cluster before donating them; and (3) The BIA sets MTD = 12 hours and WRT = 4 hours. Draft a concise executive decision memo resolving all three items.',
      stimulus: 'Asset Value $600k | EF 40% | Frequency 1/4 yr | Vendor X: $35k/yr -> ALE_after $15k | EU PII breach @ 18h | 30 retired NVMe SSDs | BIA MTD = 12h, WRT = 4h.',
      taskParts: [
        'Calculate SLE, baseline ALE, and Vendor X’s Net Annual Safeguard Value to issue a clear financial Approve/Reject recommendation.',
        'Specify the mandatory GDPR breach-notification deadline and correct IT’s flawed NVMe SSD degaussing proposal using NIST SP 800-88.',
        'Compute the maximum compliant Recovery Time Objective (RTO) honoring the BIA MTD and WRT targets.',
      ],
      planningFrame: [
        { step: '1. Quantitative Math', guidance: 'SLE = $600,000 × 0.40 = $240,000; ARO = 0.25 -> ALE_before = $60,000. Net Value = $60,000 - $15,000 - $35,000 = +$10,000/yr -> APPROVE economically!' },
        { step: '2. GDPR & NIST 800-88', guidance: 'Notify EU Lead Supervisory Authority within 72h of awareness (54h left!). Reject degaussing on NVMe SSDs (non-magnetic flash!) -> mandate NIST 800-88 Purge (Cryptographic Erase) or Destroy (shred).' },
        { step: '3. BIA Budget', guidance: 'RTO + WRT <= MTD -> RTO <= 12h - 4h = 8 hours maximum IT recovery window.' },
      ],
      sampleOutline: [
        'Quantitative Risk Recommendation: Baseline SLE = $600,000 × 0.40 = $240,000; with ARO = 0.25 (once every 4 years), ALE_before = $60,000. Vendor X delivers Net Annual Value = $60,000 - $15,000 - $35,000 = +$10,000/year—APPROVE the safeguard as economically justified.',
        'GDPR & Asset Sanitization: Under GDPR Article 33, notify the Lead Supervisory Authority within 72 hours of breach awareness (54 hours remaining) and engage the DPO and legal counsel. Immediately veto magnetic degaussing on retired NVMe SSDs because flash memory is non-magnetic; enforce NIST SP 800-88 Cryptographic Erase (Purge) or physical shredding (Destroy) before disposal.',
        'BCP/BIA Target: Enforce an IT Recovery Time Objective (RTO) of 8 hours or less so RTO (8h) + WRT (4h) remains within the 12-hour Maximum Tolerable Downtime ceiling.',
      ],
      commonPitfalls: [
        'Multiplying SLE by 4 instead of 0.25 (ARO = 1/4) or forgetting to subtract ALE_after ($15,000) in safeguard benefit.',
        'Approving magnetic degaussing for solid-state NVMe flash drives.',
      ],
      successCriteria: [
        'Exact SLE ($240k), ALE ($60k), and Net Value (+$10k) calculations are verified.',
        '72-hour GDPR deadline and NIST SP 800-88 SSD Purge/Destroy correction are explicit.',
        'Compliant 8-hour maximum RTO is derived from RTO + WRT <= MTD.',
      ],
    },
    {
      id: 'cissp-ws-02-zero-trust-crypto-physical',
      title: 'Workshop 2: Zero Trust Architecture, Post-Quantum PKI & Data-Center Life-Safety Redesign',
      chapterId: 'cissp-ch-02',
      unitId: CISSP_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A regional bank modernizes its legacy campus network and primary operations center. Four architecture proposals land on your desk: (1) Keep a flat internal VLAN trusting all LAN hosts behind one edge firewall and deploy IPsec AH Tunnel Mode for encrypted branch VPNs; (2) Manage pairwise symmetric keys across 50 partner banks instead of asymmetric PKI; (3) Switch campus Wi-Fi to WPA2-PSK with a hidden SSID; and (4) Install total-flooding CO2 fire suppression and fail-secure locks on fire exits inside a staffed 24/7 NOC running at 22% relative humidity. Draft an enterprise security architecture remediation directive.',
      stimulus: 'Flat LAN + IPsec AH VPN | 50-bank symmetric mesh vs PKI | Hidden-SSID WPA2-PSK | Occupied NOC: CO2 flood + fail-secure fire exits + 22% RH.',
      taskParts: [
        'Replace the flat LAN and IPsec AH proposal with NIST SP 800-207 Zero Trust controls, IPsec ESP Tunnel Mode, and TLS 1.3 PFS.',
        'Quantify symmetric n(n-1)/2 versus asymmetric 2n keys for 50 partner banks and recommend hybrid PKI plus NIST PQC readiness.',
        'Correct the Wi-Fi proposal (WPA3-Enterprise EAP-TLS) and remediate all three occupied-NOC physical/life-safety defects (CO2, fail-secure exits, 22% RH).',
      ],
      planningFrame: [
        { step: '1. Zero Trust & IPsec', guidance: 'Move to NIST SP 800-207 Zero Trust (PDP/PEP + microsegmentation). Reject IPsec AH (no encryption!) -> mandate IPsec ESP Tunnel Mode + TLS 1.3 PFS.' },
        { step: '2. Key Math & Wi-Fi', guidance: '50 banks: symmetric = 50×49/2 = 1,225 keys vs. asymmetric PKI = 2×50 = 100 keys (add NIST PQC ML-KEM/ML-DSA roadmap). Replace hidden-SSID PSK with WPA3-Enterprise + 802.1X EAP-TLS mutual certs.' },
        { step: '3. Life Safety & HVAC', guidance: 'LIFE SAFETY FIRST: ban CO2 flooding in staffed NOC (asphyxiation -> use Clean Agent FM-200/Inergen or Pre-Action sprinkler); change fire exits to FAIL-SAFE; raise RH from 22% (ESD risk!) to 40–60%.' },
      ],
      sampleOutline: [
        'Network & VPN Modernization: Replace implicit LAN trust with NIST SP 800-207 Zero Trust (PDP/PEP verification and microsegmentation). Reject IPsec AH because it provides zero confidentiality encryption—deploy IPsec ESP Tunnel Mode for site-to-site VPNs and TLS 1.3 for mandatory Perfect Forward Secrecy.',
        'Cryptography & Wireless Hardening: Pairwise symmetric keys for 50 partner banks demand 1,225 shared secrets versus only 100 keys under asymmetric PKI; adopt hybrid X.509 PKI with AES-GCM session keys and plan NIST PQC (ML-KEM/ML-DSA) agility. Retire hidden-SSID WPA2-PSK in favor of WPA3-Enterprise with IEEE 802.1X EAP-TLS mutual certificates.',
        'Physical Life Safety & HVAC: Prioritize human life first—replace lethal CO2 total-flooding in the occupied NOC with Clean Agents (FM-200/Inergen) plus Pre-Action dry-pipe backup, reconfigure emergency egress doors to fail-safe (unlock on power loss), and raise relative humidity from 22% (severe ESD hazard) into the 40%–60% target band.',
      ],
      commonPitfalls: [
        'Leaving IPsec AH in place expecting it to encrypt VPN payloads.',
        'Keeping fail-secure locks or CO2 flooding inside a staffed operations center.',
      ],
      successCriteria: [
        'Zero Trust PDP/PEP, IPsec ESP Tunnel Mode, and TLS 1.3 PFS corrections are clear.',
        'Exact 1,225 vs. 100 key math and WPA3-Enterprise EAP-TLS replacement are verified.',
        'CO2 replacement, fail-safe fire egress, and 40–60% humidity ESD remediation are explicit.',
      ],
    },
    {
      id: 'cissp-ws-03-iam-federation-soc-audit',
      title: 'Workshop 3: Phishing-Resistant IAM, Federation Protocol Selection & SaaS Vendor SOC Audit',
      chapterId: 'cissp-ch-03',
      unitId: CISSP_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Your enterprise prepares to launch a new mobile wealth-management app and onboard a critical third-party HR SaaS provider. Four issues arise: (1) Product managers want to use a password + mother’s maiden name as "MFA" and raw OAuth 2.0 access tokens for user authentication; (2) Vault security must pick between Biometric Scanner X (CER 0.15%) and Scanner Y (CER 0.65%); (3) The HR vendor offers only a public 2-page SOC 3 brochure and a SOC 2 Type I report; and (4) A consultant offers to begin an unannounced penetration test tonight without written authorization. Draft an IAM & assurance governance ruling.',
      stimulus: 'Password + trivia "MFA" | Raw OAuth 2.0 auth | Scanner X (CER 0.15%) vs Y (0.65%) | HR SaaS SOC 3 + SOC 2 Type I | Unannounced pentest with no RoE.',
      taskParts: [
        'Correct the MFA design (2+ distinct categories + FIDO2) and separate OAuth 2.0 (authorization) from OpenID Connect / OIDC (JWT authentication + PKCE).',
        'Select the superior biometric scanner citing CER/FAR/FRR principles and specify ABAC + PAM/JIT privilege governance.',
        'Mandate SOC 2 Type II vendor assurance and halt the unauthorized penetration test pending executive Authorization and Rules of Engagement (RoE).',
      ],
      planningFrame: [
        { step: '1. MFA & OIDC', guidance: 'Password + trivia = two Type 1 Knowledge factors (NOT MFA!). Require FIDO2/WebAuthn + OIDC (with PKCE) atop OAuth 2.0 so JWT ID tokens authenticate users cleanly.' },
        { step: '2. Biometrics & ABAC', guidance: 'Pick Scanner X (lower 0.15% CER = more accurate; tune sensitivity to minimize Type II FAR!). Enforce ABAC dynamic posture checks and PAM + JIT zero-standing privileges.' },
        { step: '3. SOC 2 Type II & RoE', guidance: 'Reject SOC 3 (marketing summary) and Type I (1-day design) alone -> demand SOC 2 Type II under NDA (6–12 mo operating effectiveness). Immediately halt any pentest lacking signed written Authorization + RoE!' },
      ],
      sampleOutline: [
        'MFA & Federation Ruling: Reject password + trivia questions because both belong to Type 1 Knowledge; deploy FIDO2/WebAuthn phishing-resistant MFA across distinct categories. Mandate OpenID Connect (OIDC) with PKCE on top of OAuth 2.0 so mobile clients receive signed JWT ID tokens for authentication rather than misusing raw OAuth authorization tokens.',
        'Biometrics & Access Control: Select Biometric Scanner X (CER 0.15% < 0.65%) for superior overall accuracy and calibrate sensitivity to minimize Type II False Acceptance Risk (FAR). Pair ABAC dynamic policies with PAM and Just-In-Time (JIT) elevation to eliminate standing admin accounts.',
        'Assurance & Testing Governance: Require an NDA-protected SOC 2 Type II report verifying 6–12 months of sustained control effectiveness across the five Trust Services Criteria before migrating HR PII. Immediately prohibit the consultant’s penetration test until signed executive Authorization and explicit Rules of Engagement (RoE) are executed.',
      ],
      commonPitfalls: [
        'Selecting the higher CER (0.65%) thinking larger numbers mean stronger biometric security.',
        'Approving SOC 2 Type I or SOC 3 for a high-risk PII processor or allowing informal verbal pentest start.',
      ],
      successCriteria: [
        'MFA factor categories, FIDO2, and OAuth vs. OIDC (+ PKCE) distinctions are exact.',
        'Lower CER (0.15%) selection and Type II FAR security priority are accurately stated.',
        'SOC 2 Type II requirement and written Authorization + RoE pentest gate are enforced.',
      ],
    },
    {
      id: 'cissp-ws-04-ir-dr-devsecops-ai',
      title: 'Workshop 4: Live Intrusion Forensics, Backup Restore Math, OWASP SQLi Fix & Shadow AI Governance',
      chapterId: 'cissp-ch-04',
      unitId: CISSP_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'On Thursday evening, SOC detects active fileless malware on a customer-portal web server tied to a SQL injection bug in an open-source microservice, while an engineer suggests pulling the server’s power cord immediately. Separately, leadership needs to know how many backup sets must be restored after a Thursday night crash (Sunday Full + daily Mon–Thu Incrementals vs. Differentials), and employees have been pasting confidential customer contracts into free consumer LLM chat portals. Draft an integrated SecOps, DR, and Secure SDLC leadership plan.',
      stimulus: 'Live fileless malware -> power cord pull? | SQLi in OSS microservice | Sun Full + Mon-Thu Inc vs Diff crash Thu night | Employees pasting contracts into consumer AI.',
      taskParts: [
        'Apply NIST SP 800-61 and RFC 3227 Order of Volatility to contain the host without wiping RAM, plus hardware write-blocker and Chain of Custody controls.',
        'Compare exact Thursday-night restore set counts (Incremental = 5 sets vs. Differential = 2 sets) and recommend immutable 3-2-1-1-0 backups + Parallel DR testing.',
        'Specify root-cause SQLi remediation (Parameterized Prepared Statements), SBOM/SCA supply-chain visibility, and Shadow AI / Prompt Injection governance controls.',
      ],
      planningFrame: [
        { step: '1. IR & Forensics', guidance: 'DO NOT pull power cord (wipes fileless malware in RAM!). Network-isolate host via EDR/VLAN, capture volatile RAM/processes first (RFC 3227), image disk via hardware write-blocker + SHA-256 + Chain of Custody, eradicate root cause before recovery.' },
        { step: '2. DR Backup Math', guidance: 'Incremental restore (Sun Full + Mon + Tue + Wed + Thu) = 5 sets; Differential restore (Sun Full + Thu Diff) = ALWAYS 2 sets! Protect backups with immutable WORM air-gap (3-2-1-1-0) and validate via Parallel DR tests.' },
        { step: '3. SDLC & AI Controls', guidance: 'Fix SQLi permanently via Parameterized Prepared Statements (not blacklists!). Track OSS dependencies via SPDX/CycloneDX SBOM + SCA in DevSecOps CI. Curb Shadow AI via AI AUP, CASB/DLP egress blocks, approved zero-retention enterprise LLM, and least-privilege tool scoping.' },
      ],
      sampleOutline: [
        'Incident Response & Forensics: Halt the power-cord pull immediately—cutting power destroys volatile RAM containing fileless malware payloads and active network state. Isolate the host at the network/EDR layer, collect RAM and live network tables first per RFC 3227 Order of Volatility, acquire a bit-stream disk copy through a hardware write-blocker with SHA-256 hashes and unbroken Chain of Custody, and eradicate the root-cause SQLi vulnerability prior to recovery.',
        'DR Backup & Testing Strategy: After a Thursday-night crash following a Sunday Full backup, Incremental backups require restoring 5 sequential sets (Sun Full + Mon–Thu), whereas Differential backups require only 2 sets (Sun Full + Thu Diff). Enforce 3-2-1-1-0 immutable/air-gapped backups and validate recovery safely through Parallel DR testing.',
        'DevSecOps, Supply Chain & AI Governance: Remediate SQL injection at the root using Parameterized Queries (Prepared Statements) and embed SCA + SPDX/CycloneDX SBOMs in CI/CD pipelines to inventory open-source risk rapidly. Eliminate Shadow AI leakage by issuing an AI Acceptable Use Policy, blocking unsanctioned LLM uploads via CASB/DLP, provisioning a zero-retention enterprise AI tenant, and defending agents against Indirect Prompt Injection with strict least-privilege permissions.',
      ],
      commonPitfalls: [
        'Unplugging the server immediately and losing volatile fileless malware evidence in RAM.',
        'Reporting 2 restore sets for Incrementals or relying solely on a WAF rule instead of Parameterized Queries for SQLi.',
      ],
      successCriteria: [
        'Network isolation, RFC 3227 RAM-first capture, hardware write-blocker, and Chain of Custody are explicit.',
        'Exact 5-set Incremental vs. 2-set Differential math and immutable backup controls are verified.',
        'Prepared Statements, SBOM/SCA, and CASB/DLP + enterprise AI Shadow-AI governance are clearly specified.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cissp-fc-01', unitId: CISSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the four mandatory ISC2 Code of Ethics canons in exact priority order.', back: '1. Protect society, the common good, public trust, and infrastructure; 2. Act honorably, honestly, justly, responsibly, and legally; 3. Provide diligent service to principals; 4. Advance and protect the profession.' },
    { id: 'cissp-fc-02', unitId: CISSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the three core CISSP quantitative risk formulas for SLE, ALE, and Net Safeguard Value.', back: 'Single Loss Expectancy (SLE) = Asset Value × Exposure Factor; Annualized Loss Expectancy (ALE) = SLE × ARO; Net Annual Safeguard Value = ALE_before - ALE_after - Annual Cost of Safeguard (ACS).' },
    { id: 'cissp-fc-03', unitId: CISSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast GDPR 72-hour breach reporting with PCI-DSS regulatory status and HIPAA BAAs.', back: 'GDPR requires reporting personal-data breaches to the supervisory authority within 72 hours; HIPAA mandates Business Associate Agreements for ePHI vendors; PCI-DSS is a contractual card-brand standard, not a federal statute.' },
    { id: 'cissp-fc-04', unitId: CISSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain NIST SP 800-88 Clear, Purge, and Destroy—and why degaussing fails on SSDs.', back: 'Clear overwrites logical sectors; Purge defeats lab recovery via degaussing (magnetic HDDs/tapes only) or Cryptographic Erase (SSDs/cloud); Destroy physically shreds media—degaussing has zero effect on non-magnetic flash SSDs.' },
    { id: 'cissp-fc-05', unitId: CISSP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do MTD, RTO, WRT, and RPO relate inside a Business Impact Analysis (BIA)?', back: 'RTO (IT system restore time) plus WRT (data verification and business resumption time) must be less than or equal to MTD (Maximum Tolerable Downtime), while RPO sets maximum acceptable data loss backward in time.' },
    { id: 'cissp-fc-06', unitId: CISSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Bell-LaPadula, Biba, Clark-Wilson, and Brewer-Nash formal security models.', back: 'Bell-LaPadula enforces confidentiality (No Read Up, No Write Down); Biba enforces integrity (No Read Down, No Write Up); Clark-Wilson uses commercial well-formed transactions + SoD; Brewer-Nash blocks client conflicts of interest.' },
    { id: 'cissp-fc-07', unitId: CISSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare symmetric vs. asymmetric key scaling formulas and explain digital signature keys.', back: 'Symmetric scales quadratically at n(n - 1) / 2 keys whereas asymmetric scales linearly at 2n keys (crossover at n = 5); encrypt confidentiality with the recipient’s public key, and sign hashes with the sender’s private key.' },
    { id: 'cissp-fc-08', unitId: CISSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Why are AES-GCM and NIST Post-Quantum algorithms (ML-KEM, ML-DSA) prioritized today?', back: 'AES-GCM delivers authenticated encryption (confidentiality + integrity, unlike leaky ECB), while NIST PQC lattice standards ML-KEM (FIPS 203) and ML-DSA (FIPS 204) protect key exchange and signatures against future quantum Shor’s attacks.' },
    { id: 'cissp-fc-09', unitId: CISSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State key physical data-center rules for fire suppression, egress locks, mantraps, and humidity.', back: 'Life safety comes first: fail-safe fire exits, Clean Agents (FM-200/Inergen) rather than asphyxiating CO2 in occupied rooms, Pre-Action dry sprinklers, mantraps against tailgating, and 40%–60% relative humidity to avoid ESD or corrosion.' },
    { id: 'cissp-fc-10', unitId: CISSP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast NIST SP 800-207 Zero Trust, IPsec AH vs. ESP, TLS 1.3, and WPA3-Enterprise.', back: 'Zero Trust verifies every request continuously via PDP/PEP and microsegmentation; IPsec ESP encrypts VPNs (AH authenticates only); TLS 1.3 mandates Perfect Forward Secrecy; WPA3-Enterprise pairs 802.1X NAC with EAP-TLS mutual certs.' },
    { id: 'cissp-fc-11', unitId: CISSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Type I (FRR), Type II (FAR), and Crossover Error Rate (CER) in biometric security.', back: 'Type I False Rejection Rate (FRR) denies valid users (usability friction); Type II False Acceptance Rate (FAR) admits impostors (severe security risk); Crossover Error Rate (where FAR = FRR) measures overall accuracy—lower CER wins.' },
    { id: 'cissp-fc-12', unitId: CISSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish SAML 2.0, OAuth 2.0, OpenID Connect (OIDC), and Kerberos SSO protocols.', back: 'SAML 2.0 uses signed XML assertions for enterprise browser SSO; OAuth 2.0 handles delegated API authorization; OIDC layers JWT authentication onto OAuth 2.0; Kerberos issues symmetric KDC TGT/Service Tickets requiring <= 5 min clock skew.' },
    { id: 'cissp-fc-13', unitId: CISSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare DAC, MAC, RBAC, RuBAC, and ABAC access control models plus PAM/JIT.', back: 'DAC delegates ACLs to file owners; MAC enforces non-overrideable OS labels; RBAC binds rights to job roles; RuBAC applies global firewall/time rules; ABAC evaluates dynamic user/device/context attributes alongside PAM Just-In-Time elevation.' },
    { id: 'cissp-fc-14', unitId: CISSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast SAST, DAST, IAST, Fuzzing, and the mandatory prerequisite for Penetration Testing.', back: 'SAST inspects static source code, DAST tests live apps externally, IAST instruments running apps, and Fuzzing injects malformed inputs; Penetration Testing safely exploits flaws and MUST begin with written Authorization and Rules of Engagement.' },
    { id: 'cissp-fc-15', unitId: CISSP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain SOC 1 vs. SOC 2 vs. SOC 3 and SOC Type I vs. Type II assurance reports.', back: 'SOC 1 audits financial reporting (ICFR), SOC 2 details five Trust Services Criteria under NDA, and SOC 3 is a public marketing summary; Type I assesses single-date design whereas Type II verifies 6–12 months of sustained operating effectiveness.' },
    { id: 'cissp-fc-16', unitId: CISSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Separation of Duties, Dual Control, Mandatory Vacation, SIEM, and SOAR.', back: 'SoD splits multi-step tasks across roles, Dual Control requires two people simultaneously, and Mandatory Vacations detect ongoing insider fraud; SIEM correlates centralized WORM logs while SOAR automates containment playbooks.' },
    { id: 'cissp-fc-17', unitId: CISSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the NIST SP 800-61 IR phases and RFC 3227 digital forensics Order of Volatility.', back: 'NIST 800-61: Preparation -> Detection/Analysis -> Containment/Eradication/Recovery -> Post-Incident; RFC 3227 collects CPU/RAM first -> network/processes -> local disk (via write-blocker + SHA-256 + Chain of Custody) -> remote logs -> tapes.' },
    { id: 'cissp-fc-18', unitId: CISSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Hot/Warm/Cold DR sites, Differential vs. Incremental restores, and the 5 DR tests.', back: 'Hot sites have live data (fastest), Warm have hardware, Cold are bare shells; Differential restores ALWAYS need 2 sets vs. Incremental needing Full + every daily; DR tests escalate Checklist -> Walkthrough -> Simulation -> Parallel -> Full Interruption.' },
    { id: 'cissp-fc-19', unitId: CISSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Name the STRIDE categories, CMMI 5 levels, and root-cause defenses for SQLi, XSS, and CSRF.', back: 'STRIDE = Spoofing, Tampering, Repudiation, Info Disclosure, DoS, Elevation; CMMI = Initial -> Managed -> Defined -> Quantitatively Managed -> Optimizing; SQLi -> Prepared Statements, XSS -> Output Encoding + CSP, CSRF -> Anti-CSRF Tokens.' },
    { id: 'cissp-fc-20', unitId: CISSP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain SBOM/SCA supply-chain controls, Database Inference vs. Aggregation, and AI Prompt Injection.', back: 'SBOMs (SPDX/CycloneDX) + SCA inventory vulnerable OSS libraries; Database Aggregation combines rows while Inference deduces hidden secrets (blocked by Polyinstantiation); Indirect Prompt Injection hijacks LLM instructions via untrusted text.' },
  ];

  const memoryAids = [
    {
      id: 'cissp-aid-01',
      unitId: CISSP_UNITS[0].id,
      title: 'Cluster 1 Anchor: "Society First · SLE/ALE/ACS · 72h GDPR · No Degauss SSD · RTO+WRT<=MTD"',
      content: 'ISC2 Canon 1 = Protect Society & Infrastructure. Quantitative math: SLE = AV × EF, ALE = SLE × ARO, Net = ALE_before - ALE_after - ACS. Due Diligence researches; Due Care acts. GDPR = 72h notice; PCI-DSS = contractual. NIST 800-88 SSD = Crypto-Erase (Purge) or Destroy (never degauss!). BIA = RTO + WRT <= MTD.',
    },
    {
      id: 'cissp-aid-02',
      unitId: CISSP_UNITS[1].id,
      title: 'Cluster 2 Anchor: "BLP Conf / Biba Integ · n(n-1)/2 vs 2n · Life First · ESP Encrypts"',
      content: 'Bell-LaPadula = Confidentiality (NRU/NWD); Biba = Integrity (NRD/NWU); Clark-Wilson = Well-Formed Tx; Brewer-Nash = Conflict Wall. Sym n(n-1)/2 vs Asym 2n; Sign = Sender Private Key; NIST PQC = ML-KEM/ML-DSA. Occupied NOC = Clean Agents + Fail-Safe Exits + 40–60% RH. Zero Trust PDP/PEP + TLS 1.3 PFS + IPsec ESP Tunnel + WPA3 EAP-TLS.',
    },
    {
      id: 'cissp-aid-03',
      unitId: CISSP_UNITS[2].id,
      title: 'Cluster 3 Anchor: "Lower CER Wins · OAuth Authz / OIDC Authn · Written RoE · SOC 2 Type II"',
      content: 'MFA = 2+ distinct categories (FIDO2 beats phishing). Biometrics: Type I FRR, Type II FAR (breach risk!), Lower CER wins. SAML = XML, OAuth = Authz, OIDC = Authn JWT, Kerberos = KDC/TGT <=5m NTP. DAC/MAC/RBAC/RuBAC/ABAC + PAM JIT. Pentest = Signed Auth + RoE FIRST! Vendor vetting = SOC 2 Type II (6–12 mo operation).',
    },
    {
      id: 'cissp-aid-04',
      unitId: CISSP_UNITS[3].id,
      title: 'Cluster 4 Anchor: "RAM Before Disk · Diff=2 / Inc=All · Parallel Safe · Prepared SQL · SBOM + AI"',
      content: 'SoD splits steps; Dual Control = together; Mandatory Vacation detects fraud. NIST 800-61: Prep->Detect->Contain/Eradicate/Recover->Lessons. RFC 3227: RAM before disk + Write-Blocker + Chain of Custody. Diff restore = ALWAYS 2 sets; Inc = Full + all dailies. DR tests: Checklist->Walkthrough->Sim->Parallel->Full. SQLi->Prepared Statements, XSS->Encode+CSP, SBOM+SCA, Polyinstantiation, AI least-privilege.',
    },
  ];

  const topicDiagnosticRoutes = CISSP_TOPICS.map((t) => {
    const unit = CISSP_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cissp-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = CISSP_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cissp-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted CISSP items.`,
    };
  });

  const spacedReviewPlans = CISSP_UNITS.map((u, idx) => ({
    id: `cissp-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = CISSP_UNITS.map((u, idx) => ({
    id: `cissp-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Cluster ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cissp-diag-0${idx + 1}-${['risk-governance-bia', 'models-crypto-network', 'iam-assessment-soc', 'secops-dr-sdlc'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cissp-ladder-foundation',
      title: 'Ladder 1: Ethics, CIA/Risk Math, Formal Models, MFA & OWASP Foundations (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cissp-ladder-applied',
      title: 'Ladder 2: Zero Trust, PKI/PQC, Federation, SOC 2 Type II & DR Execution (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cissp-ladder-mastery',
      title: 'Ladder 3: Executive Risk Trade-Offs, Cloud Escalation, Forensics & AI Governance (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of CISSP_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `cissp-form-${fIdx + 1}`,
      title: `ISC2 CISSP Timed CAT Practice Form ${fIdx + 1} (100 Items · 180 Min)`,
      timeLimitMinutes: 180,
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

module.exports = { buildCisspStudyLayers };
