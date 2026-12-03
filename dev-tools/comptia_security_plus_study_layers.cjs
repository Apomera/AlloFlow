#!/usr/bin/env node
'use strict';

// CompTIA Security+ (SY0-701) Foundation Pilot Native Study Layers:
// 20 flashcards (back >= 80c), 5 memory aids, 5 quick-reference cards, 30 glossary terms,
// 6 misconception playbooks, 4 unscored PBQ & Incident Response workshops,
// 20 topic diagnostic routes, 10 study sessions, 5 spaced review plans, 5 unit review routes,
// 3 review ladders, and 3 timed practice forms.

const { SECPLUS_UNITS, unitReferences } = require('./comptia_security_plus_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: '1.0 General Security Concepts: Controls, Zero Trust & PKI',
      formulas: [
        'Control matrix = Category (Technical/Managerial/Operational/Physical) x Type (Preventive/Detective/Deterrent/Corrective/Compensating/Directive).',
        'Digital signature = Sign hash with SENDER private key (integrity + non-repudiation); Confidentiality = Encrypt with RECIPIENT public key.',
        'Symmetric bulk speed (AES-256-GCM, ChaCha20) + Asymmetric key exchange (ECDHE forward secrecy) + Salted KDF (Argon2/bcrypt).',
      ],
      decisionRules: [
        'Place Policy Engine + Policy Administrator in Control Plane and Policy Enforcement Point (PEP) inline on Data Plane.',
        'Use compensating controls (strict VLAN/firewall isolation) whenever a legacy device cannot run primary endpoint controls.',
        'Prefer OCSP stapling over CRL downloads for low-latency, privacy-preserving certificate revocation checks.',
        'Always draft and validate a backout plan before entering a production change-management maintenance window.',
        'Use HSMs for high-throughput enterprise CA key storage and TPMs for host-bound disk encryption keys.',
      ],
      cautions: [
        'Symmetric shared-key encryption never establishes non-repudiation because both parties hold the same key.',
        'Passive IDS alerts and security cameras are detective/deterrent, not preventive.',
        'Unsalted SHA-256 is too fast for password hashing; always pair unique random salts with Argon2/bcrypt/PBKDF2.',
      ],
      checklist: [
        'Verify both control category and functional type before picking an answer.',
        'Check whose key (sender vs recipient, public vs private) is used in PKI scenarios.',
        'Confirm change-control order: impact analysis -> test -> CAB approval -> window -> verify.',
      ],
    },
    {
      title: '2.0 Threats, Vulnerabilities & Mitigations: OWASP, IoCs & Hardening',
      formulas: [
        'SQLi root fix = Parameterized queries / prepared statements; XSS fix = Context-aware output encoding + CSP.',
        'Email authentication stack = SPF (sender IP allowlist) + DKIM (cryptographic header signature) + DMARC (reject/quarantine policy).',
        'Secure protocol upgrades = FTP(21)->SFTP(22), Telnet(23)->SSH(22), HTTP(80)->HTTPS(443), LDAP(389)->LDAPS(636), SNMPv2(161)->SNMPv3.',
      ],
      decisionRules: [
        'Distinguish Shadow IT (well-meaning unapproved SaaS) from malicious insiders and external APTs.',
        'Use FIDO2/WebAuthn hardware keys to neutralize real-time adversary-in-the-middle phishing proxies.',
        'Deploy application allow-listing on fixed-purpose kiosks and POS terminals to block zero-day binaries.',
        'Recognize periodic fixed-interval outbound HTTPS/DNS TXT queries as C2 beaconing or tunneling IoCs.',
        'Enforce ASLR, DEP/NX, and bounds checking to mitigate memory-corruption buffer overflows.',
      ],
      cautions: [
        'Client-side JavaScript validation never stops SQL injection because attackers bypass the browser.',
        'Vishing = voice calls; Smishing = SMS texts; Watering hole = compromised niche website.',
        'WAF rules mitigate web attacks at the perimeter, but prepared statements fix SQLi at the code root.',
      ],
      checklist: [
        'Match the exact delivery channel on social-engineering prompts.',
        'Select code-level root-cause fixes over cosmetic workarounds when asked for BEST mitigation.',
        'Verify secure port numbers and encrypted replacements for legacy cleartext protocols.',
      ],
    },
    {
      title: '3.0 Security Architecture: CIDR, ACLs, Cloud, DLP & HA/DR',
      formulas: [
        'IPv4 usable hosts = 2^(32 - prefix) - 2 (/24=254, /25=126, /26=62, /27=30, /28=14, /29=6, /30=2).',
        'Availability = MTBF / (MTBF + MTTR); annual downtime min = (1 - Availability) * 525,600.',
        '3-2-1 backup = 3 copies, 2 distinct media types, 1 offsite/immutable copy; Differential = 2-step restore.',
      ],
      decisionRules: [
        'Evaluate firewall ACLs strictly top-down (first match wins, implicit deny all at bottom); put specific DENY above broad PERMIT.',
        'Protect OT/ICS/SCADA networks via industrial DMZs and hardware unidirectional data diodes; avoid intrusive live scans.',
        'Use vault-backed tokenization to remove payment card data from analytics PCI-DSS scope.',
        'Match DR sites to RTO budget: Hot (minutes/highest cost), Warm (hours/balanced), Cold (days/lowest cost).',
        'Remember customer always owns data classification and IAM configuration across IaaS, PaaS, and SaaS.',
      ],
      cautions: [
        'RAID mirroring provides hardware availability, NEVER protection against ransomware or accidental deletion.',
        'Full-disk encryption protects powered-off stolen drives, not live authenticated SQL dumps.',
        'Forward proxy filters outbound users; Reverse proxy / WAF shields inbound web servers.',
      ],
      checklist: [
        'Subtract 2 (network + broadcast) on every IPv4 CIDR usable-host problem.',
        'Trace firewall ACL rules line-by-line from Rule 1 downward without skipping.',
        'Verify Incremental (fastest backup) vs Differential (fastest 2-step restore).',
      ],
    },
    {
      title: '4.0 Security Operations: Wi-Fi, CVSS, SIEM/SOAR, IAM & IR/Forensics',
      formulas: [
        'NIST SP 800-61 IR order = Preparation -> Detection & Analysis -> Containment -> Eradication -> Recovery -> Lessons Learned.',
        'RFC 3227 Order of Volatility = CPU/cache -> Live RAM -> Network/Process state -> Hard Disk -> Offline archival media.',
        'True MFA = 2+ DISTINCT factor classes (Knowledge + Possession + Inherence).',
      ],
      decisionRules: [
        'Use WPA3-Enterprise (802.1X + RADIUS + EAP-TLS) for per-user wireless certificate revocation; WPA3-Personal uses SAE.',
        'Run credentialed (authenticated) vulnerability scans to eliminate missed internal flaws (false negatives).',
        'Prioritize CVSS AV:N/PR:N/UI:N flaws on internet-facing critical assets above local-only vulnerabilities.',
        'Distinguish SIEM (log aggregation/correlation/alerting) from SOAR (automated response playbooks).',
        'Contain active breaches FIRST and acquire volatile RAM BEFORE powering off or re-imaging.',
      ],
      cautions: [
        'Password + PIN or Password + Security Question is single-factor (both Knowledge), NOT MFA.',
        'Hidden SSIDs and MAC filtering are trivial obfuscation, never real wireless security.',
        'Do not run selective BYOD full-factory wipes when container wipe protects corporate data cleanly.',
      ],
      checklist: [
        'Confirm exact NIST IR phase before choosing Containment vs Eradication vs Recovery.',
        'Verify Chain of Custody + SHA-256 bit-stream image hashes on forensic questions.',
        'Check SAML (XML SSO) vs OAuth 2.0 (delegated authorization) vs OIDC (identity layer).',
      ],
    },
    {
      title: '5.0 Program Management: Governance, ALE/ROI, Vendors & Compliance',
      formulas: [
        'SLE = Asset Value (AV) * Exposure Factor (EF); ALE = SLE * Annualized Rate of Occurrence (ARO).',
        'Safeguard Net Annual Value = ALE_before - ALE_after - Annual Control Cost (justified when > 0).',
        'Governance hierarchy = Policy (mandate) -> Standard (mandatory spec) -> Procedure (runbook) -> Guideline (optional advice).',
      ],
      decisionRules: [
        'Assign classification authority to Data Owners (executives) and technical backups/ACLs to Data Custodians (IT).',
        'Match BIA metrics: RPO = max data loss window (backup frequency); RTO = max tolerable outage duration.',
        'Match vendor contracts: SLA (uptime/response), NDA (secrecy), ISA (technical network link), MSA (master), SOW (deliverables).',
        'Require signed Rules of Engagement (RoE) defining scope, windows, and emergency stops before any pentest.',
        'Request SOC 2 Type II (sustained effectiveness over time) rather than point-in-time Type I for vendor audits.',
      ],
      cautions: [
        'Convert Exposure Factor percentages (e.g., 25%) to decimals (0.25) before multiplying Asset Value.',
        'Cyber insurance is Risk Transfer (financial impact), NOT Risk Mitigation (probability reduction).',
        'PCI-DSS is an industry contractual standard; GDPR and HIPAA are legal privacy regulations.',
      ],
      checklist: [
        'Double-check SLE -> ALE -> Net ROI arithmetic step-by-step.',
        'Keep RPO (Point = data loss) distinct from RTO (Time = outage duration).',
        'Verify Known (white-box) vs Partially Known (gray-box) vs Unknown (black-box) pentest scope.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = SECPLUS_UNITS[idx];
    return {
      id: `secplus-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: unit.id,
      domainLabel: unit.label,
      title: spec.title,
      purpose: `High-yield SY0-701 pre-practice retrieval sheet for ${unit.shortLabel} covering formulas, control mappings, and exam traps.`,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: unitReferences(unit.number),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    // Ch 1 (6)
    ['Non-Repudiation', 'Cryptographic assurance via asymmetric private-key digital signatures preventing a sender from plausibly denying authorship of a message.', 0],
    ['Compensating Control', 'An alternative technical, operational, or physical safeguard deployed when a primary control is infeasible on a legacy or constrained system.', 0],
    ['Policy Enforcement Point (PEP)', 'The NIST SP 800-207 Zero Trust Data Plane component that brokers, monitors, and terminates subject-to-resource connections per Control Plane decisions.', 0],
    ['OCSP Stapling', 'TLS optimization where the web server attaches a CA-signed, timestamped certificate revocation status directly to the handshake, improving latency and privacy.', 0],
    ['Hardware Security Module (HSM)', 'Dedicated tamper-resistant hardware appliance engineered for high-throughput cryptographic key generation, lifecycle storage, and signing.', 0],
    ['Salted Key Stretching', 'Combining a unique per-user random salt with a slow KDF (Argon2, bcrypt, PBKDF2) to defeat rainbow tables and throttle offline GPU password cracking.', 0],
    // Ch 2 (6)
    ['Shadow IT', 'Information technology apps, cloud services, or devices adopted by employees without IT security approval, creating ungoverned data-exposure blind spots.', 1],
    ['Watering Hole Attack', 'Targeted intrusion that compromises a legitimate niche website frequented by members of a specific industry or organization to deliver exploits.', 1],
    ['Parameterized Query', 'Database coding practice (prepared statements) that separates SQL syntax from bound user data inputs, eliminating SQL injection at the root.', 1],
    ['Fileless Malware', 'Malicious code operating directly inside volatile memory via native system tools (PowerShell, WMI) without writing persistent executables to disk.', 1],
    ['Command-and-Control Beaconing', 'Periodic outbound callbacks from an infected host to attacker infrastructure at regular intervals, serving as a high-fidelity network IoC.', 1],
    ['Application Allow-Listing', 'Endpoint hardening control permitting only explicitly approved, signed executables to run while blocking unknown or zero-day binaries by default.', 1],
    // Ch 3 (6)
    ['Unidirectional Security Gateway', 'Hardware data diode enforcing physical one-way optical transmission from OT/ICS networks to corporate analytics while blocking inbound return signals.', 2],
    ['Screened Subnet (DMZ)', 'Perimeter network zone isolating public-facing servers (web, mail relay) between external untrusted traffic and sensitive internal VLANs.', 2],
    ['Tokenization', 'Replacing sensitive data (such as 16-digit payment card numbers) with non-mathematical surrogate tokens mapped back only inside a segregated vault.', 2],
    ['Data Loss Prevention (DLP)', 'Endpoint and network inspection controls that detect and block unauthorized transmission or copying of classified PII, PHI, or payment data.', 2],
    ['Differential Backup', 'Backup strategy copying all data modified since the last Full backup, enabling rapid two-step restoration (Last Full + latest Differential).', 2],
    ['Mean Time Between Failures (MTBF)', 'Average operational time elapsed between system failures, combined with MTTR to calculate availability as MTBF / (MTBF + MTTR).', 2],
    // Ch 4 (6)
    ['WPA3-Enterprise (802.1X)', 'Enterprise wireless authentication pairing per-user credentials or EAP-TLS certificates with a central RADIUS server for granular revocation.', 3],
    ['False Negative', 'Vulnerability or intrusion detection error in which a scanner or sensor fails to alert on a real flaw or active compromise that is present.', 3],
    ['SOAR (Security Orchestration)', 'Platform automating repetitive SOC workflows—threat-intel enrichment, EDR host isolation, and ticket creation—via codified response playbooks.', 3],
    ['Privileged Access Management (PAM)', 'Identity governance architecture eliminating standing admin rights through password vaulting, Just-in-Time elevation, and session recording.', 3],
    ['Order of Volatility', 'RFC 3227 forensic acquisition priority collecting ephemeral artifacts first (CPU registers, live RAM, network state) before disk and archival media.', 3],
    ['Chain of Custody', 'Chronological legal documentation tracking every custodian, timestamp, transfer, and SHA-256 verification hash of forensic evidence.', 3],
    // Ch 5 (6)
    ['Data Owner vs Data Custodian', 'Data Owner is the senior business executive accountable for classification and access approvals; Data Custodian is IT staff executing technical controls.', 4],
    ['Single Loss Expectancy (SLE)', 'Expected monetary impact from a single occurrence of a threat event, calculated as Asset Value (AV) multiplied by Exposure Factor (EF).', 4],
    ['Annualized Loss Expectancy (ALE)', 'Projected yearly financial loss from a threat scenario, computed as Single Loss Expectancy (SLE) multiplied by Annualized Rate of Occurrence (ARO).', 4],
    ['RTO vs RPO', 'Recovery Time Objective sets maximum tolerable service downtime; Recovery Point Objective sets maximum tolerable data-loss age (backup interval).', 4],
    ['Interconnection Security Agreement (ISA)', 'Formal technical document specifying encryption protocols, routing rules, and security contacts for two interconnected external networks.', 4],
    ['Rules of Engagement (RoE)', 'Signed pre-engagement penetration testing authorization defining in-scope targets, permitted techniques, testing windows, and emergency stops.', 4],
  ];

  return entries.map(([term, definition, unitIdx], idx) => {
    const unit = SECPLUS_UNITS[unitIdx];
    const chapter = chapters[unitIdx];
    return {
      id: `secplus-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      domainId: unit.id,
      domain: unit.shortLabel,
      chapterId: chapter.id,
      references: unitReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'secplus-mc-01',
      domainId: 'sy0-general-security-concepts',
      title: 'Mixing Up Encryption Keys, Signing Keys & Non-Repudiation',
      pattern: 'Assuming symmetric AES provides non-repudiation or confusing sender private keys with recipient public keys in PKI workflows.',
      diagnosis: 'Candidates remember that cryptography uses keys but swap who holds the private key when proving sender authorship versus hiding confidential content.',
      repairSteps: [
        'For Confidentiality (hiding content): encrypt with RECIPIENT public key; only recipient decrypts with recipient private key.',
        'For Integrity + Non-Repudiation (digital signature): sign digest with SENDER private key; anyone verifies with sender public key.',
        'Reserve symmetric ciphers (AES-256-GCM) for bulk data speed once asymmetric ECDHE establishes the shared session key.',
      ],
      unitNumber: 1,
    },
    {
      id: 'secplus-mc-02',
      domainId: 'sy0-threats-vulnerabilities-mitigations',
      title: 'Choosing Perimeter Band-Aids Over Root-Cause Code Mitigations',
      pattern: 'Selecting client-side validation, input blocklists, or WAF tuning as the BEST fix for SQL injection instead of parameterized queries.',
      diagnosis: 'Test-takers pick a familiar layered defense without checking whether the prompt asks for the root-cause secure-coding remediation.',
      repairSteps: [
        'Map SQL injection directly to parameterized queries / prepared statements plus least-privilege database accounts.',
        'Map Cross-Site Scripting (XSS) directly to context-aware output encoding plus Content-Security-Policy (CSP).',
        'Map CSRF directly to anti-CSRF synchronizer tokens plus SameSite cookie attributes.',
      ],
      unitNumber: 2,
    },
    {
      id: 'secplus-mc-03',
      domainId: 'sy0-security-architecture',
      title: 'ACL Shadowing, CIDR Off-By-Two & Confusing RAID with Backups',
      pattern: 'Placing broad allow rules above specific denies, forgetting to subtract 2 for CIDR usable hosts, or treating RAID mirroring as ransomware protection.',
      diagnosis: 'Quick mental shortcuts skip top-down first-match ACL evaluation, network/broadcast IP reservation, and logical-corruption replication across RAID mirrors.',
      repairSteps: [
        'Evaluate every firewall ACL top-down from Rule 1 and stop immediately on the first match (implicit deny at bottom).',
        'Always compute usable IPv4 hosts as 2^(32 - prefix) - 2 and double-check /26 (62), /27 (30), and /28 (14).',
        'Use RAID strictly for hardware uptime; deploy immutable/offline 3-2-1 backups for ransomware and deletion recovery.',
      ],
      unitNumber: 3,
    },
    {
      id: 'secplus-mc-04',
      domainId: 'sy0-security-operations',
      title: 'Skipping Containment or Destroying Volatile RAM During Incident Response',
      pattern: 'Powering off an infected server immediately or jumping straight to re-imaging before isolating hosts and capturing RAM.',
      diagnosis: 'Urgency to stop an active attack causes responders to overlook RFC 3227 Order of Volatility and NIST SP 800-61 phase sequencing.',
      repairSteps: [
        'Contain first via network isolation (EDR isolate / VLAN quarantine) while leaving the host powered on when memory forensics is required.',
        'Capture volatile artifacts in order: CPU/cache -> live RAM -> active connections -> disk image with SHA-256 hash.',
        'Eradicate persistence mechanisms (scheduled tasks, rogue accounts, web shells) completely before recovering from clean images.',
      ],
      unitNumber: 4,
    },
    {
      id: 'secplus-mc-05',
      domainId: 'sy0-security-operations',
      title: 'Confusing SIEM vs SOAR, Single-Factor Combinations & OAuth vs OIDC',
      pattern: 'Treating password + PIN as MFA, expecting a SIEM alone to auto-isolate hosts, or using raw OAuth 2.0 as an authentication protocol.',
      diagnosis: 'Overlapping acronyms blur distinct operational boundaries across monitoring, orchestration, and federated identity protocols.',
      repairSteps: [
        'Verify MFA uses at least TWO distinct classes (Knowledge, Possession, Inherence)—never two knowledge items.',
        'Map log ingestion/correlation/alerting to SIEM and automated multi-tool response playbooks to SOAR.',
        'Map delegated API authorization to OAuth 2.0, authentication on OAuth to OIDC, and XML enterprise SSO to SAML 2.0.',
      ],
      unitNumber: 4,
    },
    {
      id: 'secplus-mc-06',
      domainId: 'sy0-program-management-oversight',
      title: 'Swapping RTO vs RPO & Miscalculating ALE Safeguard ROI',
      pattern: 'Confusing data-loss tolerance (RPO) with outage recovery time (RTO), or buying a safeguard whose annual cost exceeds risk reduction.',
      diagnosis: 'Similar three-letter acronyms cause candidates to invert backup-frequency metrics with recovery-speed targets and skip net annual ROI subtraction.',
      repairSteps: [
        'Anchor RPO = Recovery POINT (maximum data loss age -> dictates backup/replication interval) and RTO = Recovery TIME (maximum downtime).',
        'Calculate SLE = AV * EF, ALE = SLE * ARO, and Safeguard Net Benefit = ALE_before - ALE_after - Annual_Cost.',
        'Distinguish Risk Transfer (insurance shifts financial loss) from Risk Mitigation (controls lower likelihood or impact).',
      ],
      unitNumber: 5,
    },
  ];

  const misconceptionFamilies = specs.map((s) => ({
    id: s.id,
    domainId: s.domainId,
    title: s.title,
    pattern: s.pattern,
    diagnosis: s.diagnosis,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: unitReferences(s.unitNumber),
  }));

  const misconceptionRemediationPlaybooks = specs.map((s) => ({
    id: `${s.id}-playbook`,
    familyId: s.id,
    domainId: s.domainId,
    title: `Repair Playbook: ${s.title}`,
    trigger: s.pattern,
    diagnosis: s.diagnosis,
    repairSteps: s.repairSteps,
    practiceItemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: unitReferences(s.unitNumber),
    unscored: true,
    releaseEligible: false,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildSecPlusWorkshops() {
  return [
    {
      id: 'secplus-ws-01',
      title: 'Workshop 1: Firewall ACL & Network Segmentation Audit (PBQ Lab)',
      taskType: 'Security+ PBQ Architecture Workshop',
      domainId: 'sy0-security-architecture',
      topicIds: ['S3.1', 'S3.2'],
      estimatedMinutes: 25,
      calculatorUse: 'SY0-701 Performance-Based Question (PBQ) simulation workflow; plain-text ACL & CIDR tabletop audit',
      prompt: 'Audit and repair a segmented enterprise network spanning an External WAN, a Screened Subnet (DMZ) web tier, an Internal App/DB VLAN, and an isolated OT/SCADA segment—fixing shadowed top-down firewall ACLs and right-sizing CIDR subnets.',
      stimulus: 'CompTIA Security+ (SY0-701) PBQs frequently present multi-zone network diagrams paired with stateful/stateless firewall rule tables. Common embedded defects include public-facing databases placed in the DMZ, permissive "permit any any" rules shadowing explicit blocks below them, cleartext administrative ports (Telnet 23 / FTP 21) exposed externally, and oversized or undersized CIDR masks.',
      taskParts: [
        'Part A (Zone Placement & CIDR Sizing): Assign a public HTTPS reverse proxy, internal SQL database, jump server, and 50-sensor OT VLAN to appropriate zones and compute tight CIDR prefixes (/26, /27, /28).',
        'Part B (Top-Down ACL Repair): Reorder a 6-line firewall ACL so specific DENY rules precede broader ALLOW rules, cleartext admin ports are blocked, and explicit/implicit deny-all terminates the table.',
        'Part C (Packet-Walk Verification): Trace three test packets (external HTTPS to DMZ, external SQL to DB, bastion SSH to App tier) line-by-line to prove least-privilege enforcement.',
      ],
      planningFrame: [
        { label: 'Zone Boundary Mapping', guidance: 'Place reverse proxy/WAF in DMZ, database strictly in internal restricted VLAN, admin bastion on management subnet, and OT behind a data diode or industrial DMZ.' },
        { label: 'CIDR Usable-Host Verification', guidance: 'Apply 2^(32 - prefix) - 2 to select the tightest mask meeting host count + modest growth without wasting subnet space.' },
        { label: 'First-Match ACL Ordering', guidance: 'Order rules most-specific to least-specific; eliminate shadowed denies, replace TCP 21/23/389 with TCP 22/443/636, and end with deny ip any any.' },
        { label: 'Three-Packet Dry Run', guidance: 'Simulate legitimate user traffic, legitimate admin traffic, and unauthorized lateral movement against Rules 1 through N to confirm zero policy gaps.' },
      ],
      successCriteria: [
        'Every public-facing component resides in the screened subnet (DMZ) while databases and OT assets sit in isolated internal zones.',
        'All CIDR subnet masks satisfy stated host counts using exact 2^(32 - prefix) - 2 arithmetic.',
        'Firewall ACL places specific blocks above broader permits with zero shadowed rules and zero exposed cleartext admin ports.',
        'All three test packets terminate at the intended rule with documented allow/deny outcomes.',
      ],
      commonPitfalls: [
        'Leaving a database server inside the DMZ alongside the public web front end.',
        'Placing "permit tcp any any eq 443" above a specific blocklist rule for a malicious source subnet.',
        'Forgetting to subtract 2 (network and broadcast addresses) when checking /27 (30 usable) vs /26 (62 usable).',
        'Allowing direct SSH from the external internet instead of routing admin sessions through a hardened VPN and bastion host.',
      ],
      sampleOutline: [
        '1. Topology: WAN -> Perimeter FW -> DMZ (Reverse Proxy/WAF, /28 = 14 hosts) -> Internal FW -> App/DB VLAN (/27 = 30 hosts) + OT VLAN (/26 = 62 hosts behind data diode).',
        '2. ACL Order: Rule 1 DENY known bad CIDR -> Rule 2 PERMIT WAN->DMZ TCP 443 -> Rule 3 PERMIT DMZ->App TCP 8443 -> Rule 4 PERMIT Bastion->All TCP 22 -> Rule 5 DENY IP ANY ANY (log).',
        '3. Dry Run: External HTTPS hits Rule 2 (Allow); External TCP 1433 SQL hits Rule 5 (Deny); Lateral DMZ->OT hits Rule 5 (Deny).',
      ],
      references: unitReferences(3),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'secplus-ws-02',
      title: 'Workshop 2: Incident Response Playbook & Log Triage (PBQ Lab)',
      taskType: 'Security+ SOC Operations & Forensics Workshop',
      domainId: 'sy0-security-operations',
      topicIds: ['S4.3', 'S4.4'],
      estimatedMinutes: 25,
      calculatorUse: 'NIST SP 800-61 & RFC 3227 SOC log-triage and forensic preservation tabletop exercise',
      prompt: 'Triage a multi-source SIEM alert bundle (firewall egress, authentication impossible travel, and PowerShell process creation), sequence NIST SP 800-61 Incident Response actions, and draft an RFC 3227 Order of Volatility preservation plan.',
      stimulus: 'SY0-701 operational scenarios test whether responders can correlate seemingly isolated log lines (failed VPN logins -> successful login from a foreign IP -> encoded PowerShell launch -> 60-second outbound HTTPS beacons) into a unified attack timeline, isolate infected hosts WITHOUT destroying volatile RAM evidence, and eradicate persistence prior to recovery.',
      taskParts: [
        'Part A (Cross-Log Correlation): Link authentication, EDR process, and DNS/firewall logs to identify initial access, execution technique, and suspected C2 beaconing.',
        'Part B (Containment & Volatility Preservation): Sequence network isolation, volatile RAM acquisition, bit-stream disk imaging, SHA-256 hashing, and chain-of-custody documentation.',
        'Part C (Eradication, Recovery & Lessons Learned): Specify persistence removal (rogue accounts, scheduled tasks), clean-image rebuilds, credential rotation, and post-incident SIEM rule tuning.',
      ],
      planningFrame: [
        { label: 'Multi-Source IoC Triage', guidance: 'Correlate timestamps across UTC-synchronized auth, EDR, and proxy logs to separate true compromise from benign noise.' },
        { label: 'Containment Without Evidence Loss', guidance: 'Quarantine network NIC / EDR isolate FIRST without unplugging power; capture RAM and live network sockets before disk imaging.' },
        { label: 'Forensic Integrity & Chain', guidance: 'Use hardware write-blockers, compute SHA-256 hashes immediately upon capture, and log every custodian transfer.' },
        { label: 'Clean Recovery & Closure', guidance: 'Eliminate root cause + backdoors, restore from verified immutable backups, reset compromised tokens/passwords, and run Lessons Learned.' },
      ],
      successCriteria: [
        'Correlates all three log sources accurately using UTC timestamps to trace initial access through C2 beaconing.',
        'Sequences Containment ahead of Eradication and Recovery, explicitly preserving volatile RAM prior to shutdown.',
        'Includes write-blocker usage, SHA-256 cryptographic hashing, and documented Chain of Custody.',
        'Closes with concrete Lessons Learned updates to SIEM correlation rules, MFA policy, and IR playbooks.',
      ],
      commonPitfalls: [
        'Pulling the server power cord immediately and wiping fileless PowerShell payloads from volatile RAM.',
        'Re-imaging an endpoint without revoking stolen active SSO session tokens or removing attacker-created admin accounts.',
        'Analyzing forensic evidence directly on the original suspect drive instead of a hash-verified bit-stream copy.',
        'Skipping Post-Incident Lessons Learned once business systems return online.',
      ],
      sampleOutline: [
        '1. Timeline (UTC): 02:11 failed VPN spray -> 02:14 impossible-travel login -> 02:16 encoded PowerShell (fileless) -> 02:18 periodic 60s HTTPS C2 beacon.',
        '2. Contain & Preserve: EDR network-isolate host + revoke user SSO sessions -> acquire live RAM & active socket table -> bit-stream disk image via write-blocker + SHA-256 + Chain of Custody form.',
        '3. Eradicate, Recover & Learn: Delete rogue scheduled task & rotate creds -> rebuild from golden image + immutable backup -> add FIDO2 MFA + SIEM beacon alert in Lessons Learned.',
      ],
      references: unitReferences(4),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'secplus-ws-03',
      title: 'Workshop 3: PKI/Certificate & Cryptographic Selection Matrix',
      taskType: 'Security+ Cryptography & PKI Design Workshop',
      domainId: 'sy0-general-security-concepts',
      topicIds: ['S1.4', 'S3.3'],
      estimatedMinutes: 20,
      calculatorUse: 'Applied cryptography selection matrix across TLS 1.3, PKI lifecycle, password KDFs, and data states',
      prompt: 'Construct a complete enterprise cryptographic selection matrix matching four real workloads—external HTTPS API, 40 TB database backups, user credential vault, and digitally signed software releases—to exact algorithms, key sizes, key storage hardware, and revocation mechanisms.',
      stimulus: 'Many SY0-701 questions hinge on picking the exact cryptographic building block for a specific assurance goal: bulk speed (symmetric AES-256-GCM), forward-secret key exchange (ECDHE), non-repudiation (ECDSA/RSA private-key signatures), salted password stretching (Argon2/bcrypt), hardware key protection (HSM vs TPM), and fast private revocation checking (OCSP stapling).',
      taskParts: [
        'Part A (Workload-to-Primitive Mapping): Select exact symmetric, asymmetric, hash, and KDF primitives for all four enterprise workloads and justify key-length choices.',
        'Part B (PKI & Revocation Architecture): Design a two-tier CA hierarchy (offline Root CA + HSM-backed Issuing CA) using OCSP stapling and short-lived automated certificates.',
        'Part C (Failure-Mode Audit): Explain why four common anti-patterns (unsalted SHA-256 passwords, direct RSA bulk encryption, self-signed public certs, static RSA key exchange without PFS) fail.',
      ],
      planningFrame: [
        { label: 'Goal-to-Primitive Match', guidance: 'Bulk confidentiality -> AES-256-GCM; Key exchange -> ECDHE; Integrity -> SHA-256/SHA-3; Non-repudiation -> ECDSA/RSA signature; Passwords -> Salted Argon2.' },
        { label: 'Hardware Key Protection', guidance: 'Protect Root/Issuing CA and code-signing private keys in FIPS-validated HSMs; bind laptop disk keys to onboard TPM 2.0 chips.' },
        { label: 'Revocation & Lifecycle', guidance: 'Enable OCSP stapling on public TLS gateways, keep Root CA air-gapped offline, and automate certificate renewal before expiry.' },
        { label: 'Anti-Pattern Elimination', guidance: 'Ban deprecated MD5, SHA-1, DES/3DES, RC4, TLS 1.0/1.1, and ECB block mode across all enterprise baselines.' },
      ],
      successCriteria: [
        'Correctly pairs every workload with modern authenticated symmetric, asymmetric, or KDF primitives and current key lengths.',
        'Distinguishes sender private-key signing from recipient public-key encryption cleanly.',
        'Specifies offline Root CA, HSM key custody, and OCSP stapling for low-latency revocation verification.',
        'Explains concrete failure mechanisms for unsalted hashes, lack of forward secrecy, and direct RSA bulk encryption.',
      ],
      commonPitfalls: [
        'Storing user passwords with plain fast SHA-256 instead of salted Argon2, bcrypt, or PBKDF2.',
        'Attempting to encrypt multi-terabyte backups directly with asymmetric RSA rather than hybrid envelope encryption.',
        'Keeping the enterprise Root CA permanently connected to the corporate internet-facing LAN.',
        'Enabling TLS 1.2 static RSA key exchange instead of ECDHE, losing Perfect Forward Secrecy if the server key leaks later.',
      ],
      sampleOutline: [
        '1. Matrix: External API -> TLS 1.3 (ECDHE + ECDSA-256 + AES-256-GCM + OCSP stapling); 40 TB Backups -> Hybrid envelope (AES-256-GCM data key wrapped by HSM RSA-3072/KMS); Passwords -> Unique 128-bit salt + Argon2id; Code Signing -> SHA-256 digest signed by HSM ECDSA private key.',
        '2. PKI Hierarchy: Air-gapped Offline Root CA -> Online HSM-backed Issuing CA -> Automated ACME 90-day leaf certs.',
        '3. Deprecated Ban List: Block MD5, SHA-1, DES, 3DES, RC4, ECB mode, and TLS < 1.2 via automated CI/CD scanners.',
      ],
      references: unitReferences(1),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'secplus-ws-04',
      title: 'Workshop 4: Risk Register ALE/RTO/RPO Business Continuity Plan',
      taskType: 'Security+ Governance, Risk & Business Continuity Workshop',
      domainId: 'sy0-program-management-oversight',
      topicIds: ['S5.1', 'S5.2', 'S5.3', 'S5.4'],
      estimatedMinutes: 25,
      calculatorUse: 'Quantitative risk calculation (SLE = AV * EF, ALE = SLE * ARO, ROI) and BIA recovery-tier planning',
      prompt: 'Build an executive risk register and Business Continuity Plan evaluating three enterprise threat scenarios with quantitative SLE/ALE/ROI math, selecting Risk Treatments (Mitigate/Transfer/Avoid/Accept), mapping RTO/RPO to DR site tiers, and specifying vendor agreement clauses.',
      stimulus: 'Domain 5.0 (20% of SY0-701) tests quantitative risk justification and business-continuity governance. Security leaders must translate technical vulnerabilities into board-ready financial metrics (SLE, ALE, net annual safeguard ROI), align RTO/RPO recovery targets with Hot/Warm/Cold DR budgets, and enforce SLA/ISA/SOC 2 Type II accountability across third-party suppliers.',
      taskParts: [
        'Part A (Quantitative Risk Math): Compute SLE, ALE_before, ALE_after, and Net Annual Safeguard Value for two candidate controls to make a defensible budget recommendation.',
        'Part B (BIA & DR Alignment): Map Tier-1 payment processing (RTO 15 min / RPO 5 min) and Tier-3 archival reporting (RTO 72 hr / RPO 24 hr) to exact DR site tiers and backup schedules.',
        'Part C (Third-Party & Compliance Clauses): Specify required vendor agreements (SLA, ISA, NDA, SOC 2 Type II) and regulatory breach-notification duties (GDPR 72-hr / HIPAA / PCI-DSS).',
      ],
      planningFrame: [
        { label: 'SLE & ALE Baseline', guidance: 'Compute SLE = AV * EF (using decimal EF) and ALE = SLE * ARO; verify every unit (per-event vs per-year).' },
        { label: 'Safeguard ROI Gate', guidance: 'Compute Net Value = ALE_before - ALE_after - Annual_Control_Cost; reject negative-ROI controls unless legally or safety-mandated.' },
        { label: 'RTO/RPO -> DR Tier Match', guidance: 'Tier-1 (15m RTO / 5m RPO) -> Hot active-active + continuous replication; Tier-3 (72h RTO / 24h RPO) -> Cold/Warm + nightly immutable backups.' },
        { label: 'Governance & Vendor Accountability', guidance: 'Assign executive Data Owners, enforce SLA uptime + ISA network security + annual SOC 2 Type II audits, and test via tabletop exercises.' },
      ],
      successCriteria: [
        'All SLE, ALE, and safeguard ROI calculations are mathematically exact with clear go/no-go justifications.',
        'Correctly distinguishes RTO (downtime limit) from RPO (data-loss window) across Tier-1 and Tier-3 workloads.',
        'Matches all four risk treatments (Mitigate, Transfer, Avoid, Accept) accurately to business scenarios.',
        'Includes concrete SLA, ISA, SOC 2 Type II, and regulatory breach-notification requirements.',
      ],
      commonPitfalls: [
        'Buying a $45,000/yr security appliance to save $20,000/yr in ALE without any regulatory or safety mandate.',
        'Recommending nightly tapes for a payment cluster carrying a 5-minute RPO mandate.',
        'Confusing Risk Transfer (cyber insurance) with Risk Mitigation (reducing attack likelihood).',
        'Accepting a point-in-time SOC 2 Type I report instead of a sustained SOC 2 Type II audit for a critical SaaS vendor.',
      ],
      sampleOutline: [
        '1. Risk Math Example: AV = $500,000, EF = 0.30 -> SLE = $150,000; ARO = 0.4 -> ALE_before = $60,000/yr. Control costs $18,000/yr and cuts ARO to 0.05 (ALE_after = $7,500/yr) -> Net ROI = $60k - $7.5k - $18k = +$34,500/yr (Approve).',
        '2. BIA & DR: Tier-1 Checkout (RTO 15m, RPO 5m) -> Hot active-active multi-region + continuous replication; Tier-3 Archive (RTO 72h, RPO 24h) -> Cold DR + nightly differential immutable backups.',
        '3. Vendor & Compliance: Require SLA (99.95% uptime), ISA (IPSec/TLS 1.3 specs), annual SOC 2 Type II, GDPR 72-hour notification clause, and biannual tabletop drills.',
      ],
      references: unitReferences(5),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const cards = [];
  chapters.forEach((chapter, unitIdx) => {
    const unit = SECPLUS_UNITS[unitIdx];
    chapter.sections.forEach((section, secIdx) => {
      const idx = unitIdx * 4 + secIdx + 1;
      const front = `SY0-701 ${unit.shortLabel} (${section.heading}): What core control rule and exam trap apply here?`;
      const back = `${section.content} Watch out for this common exam trap: ${section.commonMisconceptions[0]}`;
      cards.push({
        id: `secplus-fc-${String(idx).padStart(2, '0')}`,
        chapterId: chapter.id,
        sectionId: section.id,
        domainId: unit.id,
        domain: unit.shortLabel,
        front,
        back,
        tags: section.keyTerms.slice(0, 3),
        references: unitReferences(unit.number),
        reviewStatus: 'source-reviewed-editorial-pass',
        releaseEligible: false,
      });
    });
  });
  return cards;
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      title: 'C-A-Z-P for General Security Concepts (1.0)',
      mnemonic: 'C-A-Z-P',
      content: 'C = CIA + Control Category x Type (Preventive stops, Detective alerts, Compensating substitutes); A = AAA (AuthN/AuthZ/Accounting); Z = Zero Trust (PE+PA Control Plane, PEP Data Plane); P = PKI (Sign w/ Sender Private, Encrypt w/ Recipient Public, OCSP stapling).',
      tags: ['controls', 'zero-trust', 'pki'],
    },
    {
      title: 'S-P-A-C for Threats & Mitigations (2.0)',
      mnemonic: 'S-P-A-C',
      content: 'S = Social engineering channels (Vishing=voice, Smishing=SMS, Watering hole=niche site, FIDO2 stops AiTM); P = Parameterized queries fix SQLi, Encoding+CSP fix XSS; A = Allow-listing blocks zero-days; C = Clear cleartext ports (21->22, 23->22, 80->443, 389->636).',
      tags: ['owasp', 'phishing', 'hardening'],
    },
    {
      title: 'Z-A-D-R for Security Architecture (3.0)',
      mnemonic: 'Z-A-D-R',
      content: 'Z = Zones (DMZ web, internal DB, diode-isolated OT/ICS); A = ACLs top-down first-match + CIDR usable = 2^(32-n)-2; D = Data states (Rest=AES, Transit=TLS 1.3, Tokenization, DLP); R = Resilience (Availability = MTBF/(MTBF+MTTR), Differential=2-step restore, 3-2-1 immutable).',
      tags: ['cidr', 'acl', 'resilience'],
    },
    {
      title: 'P-D-C-E-R-L for Security Operations & IR (4.0)',
      mnemonic: 'P-D-C-E-R-L',
      content: 'NIST SP 800-61 IR order: Preparation -> Detection/Analysis -> Containment (isolate FIRST!) -> Eradication -> Recovery -> Lessons Learned. Pair with Volatility (CPU -> RAM -> Disk -> Archive), WPA3-Enterprise 802.1X, SIEM (alert) vs SOAR (automate), and PAM JIT.',
      tags: ['incident-response', 'forensics', 'siem-soar'],
    },
    {
      title: 'G-A-R-V for Program Management (5.0)',
      mnemonic: 'G-A-R-V',
      content: 'G = Governance (Policy->Standard->Procedure->Guideline; Owner classifies, Custodian backs up); A = ALE math (SLE=AV*EF, ALE=SLE*ARO, ROI=ALE_old-ALE_new-Cost); R = RTO (downtime) vs RPO (data loss); V = Vendor contracts (SLA uptime, ISA link, SOC 2 Type II, signed RoE).',
      tags: ['ale-math', 'rto-rpo', 'governance'],
    },
  ];

  return specs.map((spec, idx) => {
    const unit = SECPLUS_UNITS[idx];
    const chapter = chapters[idx];
    return {
      id: `secplus-aid-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: unit.id,
      domain: unit.shortLabel,
      title: spec.title,
      mnemonic: spec.mnemonic,
      content: spec.content,
      tags: spec.tags,
      references: unitReferences(unit.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, unitIdx) => {
    const unit = SECPLUS_UNITS[unitIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = unit.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `secplus-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: unit.id,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[unitIdx * 4 + secIdx]?.id || '',
        memoryAidId: memoryAids[unitIdx]?.id || '',
        quickReferenceId: quickReference[unitIdx]?.id || '',
        diagramId: diagrams[unitIdx]?.id || '',
        playbookId: playbooks[Math.min(playbooks.length - 1, unitIdx)]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...SECPLUS_UNITS.map((unit, idx) => {
      const unitItems = items.filter((it) => it.domainId === unit.id).slice(0, 12).map((it) => it.id);
      return {
        id: `secplus-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Domain ${unit.number} Focus Session: ${unit.shortLabel}`,
        sessionType: 'Domain deep-dive block',
        durationMinutes: 40,
        domainId: unit.id,
        purpose: `Build operational mastery across ${unit.label} using four structured lessons, retrieval cards, and ${unitItems.length} targeted SY0-701 items.`,
        itemIds: unitItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Review chapter lessons', durationMinutes: 12, action: `Read all four sections of "${unit.label}" and verify the control-trap matrices.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 6, action: 'Recall the 4 domain flashcards aloud before flipping to inspect the backs.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 6, action: 'Complete all 4 chapter checks and verify every rationale.' },
          { order: 4, id: 'drill', label: 'Targeted practice drill', durationMinutes: 16, action: `Work through ${unitItems.length} linked ${unit.shortLabel} scenarios.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'secplus-session-06',
      title: 'PKI, Cryptography & Secure Protocol Rapid Drill',
      sessionType: 'Technical mastery sprint',
      durationMinutes: 35,
      domainId: 'sy0-general-security-concepts',
      purpose: 'Combine PKI signing/encryption, TLS 1.3, salted KDFs, port-to-protocol upgrades, and data-state safeguards.',
      itemIds: items.filter((it) => ['S1.4', 'S2.3', 'S3.3'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'matrix', label: 'Crypto selection matrix', durationMinutes: 10, action: 'Review Workshop 3 workload-to-primitive rules and key custody.' },
        { order: 2, id: 'drill', label: '20-item crypto & port drill', durationMinutes: 25, action: 'Complete 20 targeted cryptography, TLS, and protocol-hardening items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'secplus-session-07',
      title: 'CIDR, Firewall ACLs & Network Architecture PBQ Prep',
      sessionType: 'Architecture PBQ sprint',
      durationMinutes: 40,
      domainId: 'sy0-security-architecture',
      purpose: 'Practice IPv4 subnetting, top-down first-match ACL evaluation, DMZ/OT segmentation, and HA/backup design.',
      itemIds: items.filter((it) => ['S3.1', 'S3.2', 'S3.4'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'pbq', label: 'Firewall ACL & CIDR lab', durationMinutes: 15, action: 'Walk through Workshop 1 zone placement and three-packet ACL dry run.' },
        { order: 2, id: 'drill', label: '20-item architecture drill', durationMinutes: 25, action: 'Solve 20 CIDR, ACL, cloud, and DR resilience items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'secplus-session-08',
      title: 'SOC Operations, SIEM/SOAR & Incident Response Lab',
      sessionType: 'SOC operations sprint',
      durationMinutes: 45,
      domainId: 'sy0-security-operations',
      purpose: 'Sharpen CVSS triage, log correlation, IAM/MFA/PAM controls, NIST IR ordering, and forensic Order of Volatility.',
      itemIds: items.filter((it) => ['S4.2', 'S4.3', 'S4.4'].includes(it.topicIds[0])).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'ir-lab', label: 'IR & log-triage tabletop', durationMinutes: 15, action: 'Work through Workshop 2 multi-log correlation and volatility steps.' },
        { order: 2, id: 'drill', label: '25-item SOC drill', durationMinutes: 30, action: 'Complete 25 operations, IAM, IR, and forensics questions.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'secplus-session-09',
      title: 'Quantitative Risk (ALE/ROI), Vendors & Compliance Lab',
      sessionType: 'GRC governance sprint',
      durationMinutes: 40,
      domainId: 'sy0-program-management-oversight',
      purpose: 'Verify SLE/ALE/ROI math, RTO/RPO BIA tiers, SLA/ISA/SOC 2 vendor agreements, and GDPR/HIPAA/PCI-DSS duties.',
      itemIds: items.filter((it) => it.unitNumber === 5).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'risk-lab', label: 'Risk register & BIA lab', durationMinutes: 15, action: 'Complete Workshop 4 quantitative ROI and DR-tier mapping.' },
        { order: 2, id: 'drill', label: '25-item GRC drill', durationMinutes: 25, action: 'Solve 25 governance, risk-math, vendor, and audit items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'secplus-session-10',
      title: 'Full SY0-701 Five-Domain Mixed Stamina Rehearsal',
      sessionType: 'Cross-domain exam rehearsal',
      durationMinutes: 55,
      domainId: 'sy0-security-operations',
      purpose: 'Rehearse switching rapidly across all 5 SY0-701 domains under realistic 1-minute-per-question pacing.',
      itemIds: items.filter((_, i) => i % 5 === 0).slice(0, 44).map((it) => it.id),
      steps: [
        { order: 1, id: 'warmup', label: 'Memory-aid sweep', durationMinutes: 5, action: 'Review all 5 domain mnemonics (C-A-Z-P through G-A-R-V).' },
        { order: 2, id: 'mixed', label: '44-item mixed set', durationMinutes: 40, action: 'Complete 44 mixed questions spanning all 20 SY0-701 topics.' },
        { order: 3, id: 'debrief', label: 'Playbook error audit', durationMinutes: 10, action: 'Map any misses to Playbooks 1-6 and restate the repair rule.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = SECPLUS_UNITS.map((unit, idx) => ({
    id: `secplus-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: unit.id,
    title: `${unit.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 4]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Chapter lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Domain flashcards + 5-item targeted retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: Cross-domain operational transfer drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference recall + timed check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = SECPLUS_UNITS.map((unit, idx) => {
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `secplus-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: unit.number,
      domainId: unit.id,
      chapterId: chapters[idx].id,
      title: `Domain ${unit.number} Consolidation: ${unit.shortLabel}`,
      purpose: `Consolidate "${unit.label}" across 4 lessons, 4 inline checks, and ${unitItemIds.length} linked practice items.`,
      itemIds: unitItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'secplus-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: Controls, Ports, Social Engineering & Core Governance',
      description: 'Lock in reliable accuracy on control categories, CIA/AAA, secure port upgrades, phishing channels, and governance hierarchy.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'secplus-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: PKI, CIDR/ACLs, CVSS Triage & Backup/DR Tradeoffs',
      description: 'Connect hybrid cryptography, CIDR host math, ACL ordering, authenticated scanning, WPA3-Enterprise, and incremental/differential recovery.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'secplus-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Multi-Log SOC Triage, Zero Trust, Forensics & ALE ROI',
      description: 'Master complex PBQ-style scenarios combining SIEM/SOAR log triage, RFC 3227 volatility, ICS/SCADA isolation, and quantitative safeguard ROI.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  // 3 balanced timed practice forms (73-74 items each covering all 5 SY0-701 domains = 220 total)
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `secplus-form-${formIdx + 1}`,
      title: `CompTIA Security+ (SY0-701) Independent Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced sampler spanning all 5 SY0-701 domains for timed pacing practice only; does not predict official 100-900 scaled CompTIA scores.`,
      estimatedMinutes: 85,
      itemIds: formItems,
      unscored: true,
      officialItem: false,
      scorePrediction: false,
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildSecPlusWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
