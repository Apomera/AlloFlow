#!/usr/bin/env node
'use strict';

// CompTIA CySA+ (CS0-003) Native Study Layers:
// 4 quick-reference cards, 30 glossary terms, 6 misconception playbooks,
// 4 unique unscored CySA+ SOC/DFIR Workshops, 20 flashcards (back >= 80c, source-reviewed-editorial-pass),
// 4 memory aids, 20 topic diagnostic routes, 10 study sessions, 4 spaced review plans,
// 4 unit review routes, 3 review ladders, and 3 timed practice forms.

const { CYSA_DOMAINS, chapterReferences } = require('./comptia_cysa_plus_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: 'Domain 1: Security Operations — UTC Correlation, Beaconing, ATT&CK & Detection Rules',
      formulas: [
        'UTC Conversion: `UTC = Local_Time - Offset` (`14:22:10-05:00 -> 19:22:10Z`; `03:15:00+09:00 -> prior day 18:15:00Z`).',
        'C2 Beacon Jitter Window = `[Interval * (1 - Jitter), Interval * (1 + Jitter)]` (`60s +/- 20% -> 48s to 72s`).',
        'Alert Precision = `TP / (TP + FP)` (`Recall / Sensitivity = TP / [TP + FN]`); SIEM Raw GB/day = `(EPS * Bytes * 86,400) / 10^9`.',
      ],
      decisionRules: [
        'Place network TAPs/SPAN sensors **inside/pre-NAT** to preserve RFC 1918 client source IPs before outbound PAT translation.',
        'Rule Engines: **Sigma** = vendor-neutral SIEM/OS logs; **YARA** = PE/ELF files & RAM (`uint16(0) == 0x5A4D` = MZ); **Suricata/Snort** = network packets/PCAPs.',
        'Pyramid of Pain (bottom -> apex): `Hash -> IP -> Domain -> Network/Host Artifacts -> Tools -> TTPs` (hunt TTPs via MITRE ATT&CK!).',
        'Email Anti-Spoofing: **SPF** (authorized sender IPs) + **DKIM** (cryptographic header/body signature) + **DMARC `p=reject`** (From-domain alignment).',
        'Identity Threats: `Event ID 4769` + `0x17` RC4 = **Kerberoasting**; `winword.exe -> powershell.exe -enc` = macro LOLBin execution.',
      ],
      cautions: [
        'Password resets alone do **not** revoke illicit **OAuth app consent grants** or active session refresh tokens—revoke grants in the IdP!',
        'Keep **human-in-the-loop** SOAR approval gates before auto-quarantining Domain Controllers or production database clusters.',
      ],
      checklist: [
        'Normalize every multi-source timestamp to UTC before ordering attacker lateral-movement steps.',
        'Decode Base64 (`-enc`), hex (`4d5a`), and URL-encoded (`%2e%2e%2f`) strings before dismissing web or endpoint alerts.',
      ],
    },
    {
      title: 'Domain 2: Vulnerability Management — Scanning, CVSS/EPSS/KEV, OWASP & Compensating Controls',
      formulas: [
        'CVSS v3.1 Severity Bands: `None 0.0` | `Low 0.1–3.9` | `Medium 4.0–6.9` | `High 7.0–8.9` | `Critical 9.0–10.0`.',
        'CVSS Vector Keys: `AV:(N/A/L/P)` | `AC:(L/H)` | `PR:(N/L/H)` | `UI:(N/R)` | `S:(U/C)` (`S:C` = cross-boundary impact like XSS or VM escape).',
        'Risk Priority Rank = `CISA KEV (Active Wild) + High EPSS (30d Prob) + Internet-Exposed + Crown-Jewel Data > Raw CVSS Alone`.',
      ],
      decisionRules: [
        'Discovery: **Credentialed SSH/WMI** = server patch truth (eliminates RHEL/Ubuntu backport false positives); **Agents** = roaming laptops; **Passive SPAN** = fragile ICS/SCADA PLCs.',
        'AppSec Pipeline: **SAST** = white-box source code; **DAST** = black-box running HTTP; **SCA + SBOM** = vulnerable open-source transitive libraries.',
        '**SQLi** -> Parameterized queries; **XSS** -> Context-aware output encoding + CSP; **SSRF (`169.254.169.254`)** -> URL allowlists + **IMDSv2**; **IDOR/BOLA** -> Per-object server authz.',
        'When clinical/legacy systems cannot be patched immediately, deploy **Compensating Controls**: microsegmented VLAN ACLs, MFA jump host, and WAF virtual patching.',
      ],
      cautions: [
        'Never run active aggressive Nmap/vulnerability exploit scripts against live **ICS/SCADA PLCs** or safety-critical medical IoT devices.',
        'Never close a CVE ticket on change-request submission—require a clean **post-patch credentialed verification rescan**.',
      ],
      checklist: [
        'Verify whether `S:C`, `PR:N`, `UI:N`, `AV:N`, high EPSS, and CISA KEV apply before ordering emergency patching.',
        'Distinguish **Remediation** (eliminates flaw via patch) from **Compensating Mitigation** (WAF/ACL reduces likelihood/impact).',
      ],
    },
    {
      title: 'Domain 3: Incident Response & Forensics — NIST 800-61, Volatility, Artifacts & Clean Recovery',
      formulas: [
        'NIST SP 800-61 Lifecycle: `1. Preparation -> 2. Detection & Analysis -> 3. Containment, Eradication & Recovery -> 4. Post-Incident Activity`.',
        'RFC 3227 Order of Volatility: `1. CPU Registers/Cache -> 2. RAM / Live Sockets / ARP -> 3. Disk / Swap -> 4. Remote Logs -> 5. Archival Backups`.',
        'Windows 4624 Logon Types: `Type 2 = Interactive Console` | `Type 3 = Network (SMB/PtH)` | `Type 7 = Unlock` | `Type 10 = RDP RemoteInteractive`.',
      ],
      decisionRules: [
        '**Contain BEFORE Eradicating**, and use **EDR Network Quarantine** (keep power ON!) so live RAM, encryption keys, and injected processes survive.',
        'Acquire disks via a **Hardware Write-Blocker** into a bit-stream image, verify **SHA-256 hash parity**, log **Chain of Custody**, and analyze a **working clone**.',
        'Memory/Disk Forensics: Volatility `psscan` + `malfind` (RWX RAM injection); NTFS `$STANDARD_INFORMATION` older than `$FILE_NAME` = **Timestomping**; **Prefetch/Amcache** = deleted binary execution.',
        'Active Directory **Golden Ticket (`krbtgt`)** eviction requires resetting the `krbtgt` password **TWICE** across domain controller replication.',
      ],
      cautions: [
        'Check **Adversary Dwell Time** against backup dates—restoring a snapshot taken *after* initial webshell/backdoor implant re-infects production!',
        'Issue a **Legal Hold** immediately upon suspected litigation or insider theft to freeze automated log/mailbox purge schedules.',
      ],
      checklist: [
        'Scope all compromised accounts, OAuth tokens, scheduled tasks, and hosts *before* tipping off an APT with piecemeal password resets.',
        'Feed Phase 4 blameless **Lessons Learned** directly back into Phase 1 SIEM detections and IR playbooks.',
      ],
    },
    {
      title: 'Domain 4: Reporting & Communication — SLAs, Risk Exceptions, OOB Comms & SOC Metrics',
      formulas: [
        '`MTTD` = avg(Compromise -> Detection); `MTTA` = avg(Alert -> Triage Start); `MTTR` = avg(Detection -> Contained/Recovered); `Dwell Time` = Compromise -> Detected/Evicted.',
        'Quantitative Risk: `SLE = Asset Value (AV) * Exposure Factor (EF)`; `ALE = SLE * Annualized Rate of Occurrence (ARO)`.',
        'Uptime SLA Budgets (30-day month = `43,200 min`): `99.9% = 43.2 min` | `99.99% = 4.32 min` | `99.999% = 25.9 sec`.',
      ],
      decisionRules: [
        'Overdue Patch / Unpatchable Asset -> Submit a **time-bound Risk Exception** with compensating controls + expiration date for **Executive/Risk-Owner sign-off** in the Risk Register.',
        'End-of-Life (EOL) OS Inhibitor -> Isolate in microsegmented VLAN + heighten EDR/SIEM monitoring + fund formal migration/decommissioning.',
        'Compromised AD/Exchange/Slack -> Switch IR coordination immediately to pre-staged encrypted **Out-of-Band (OOB)** channels.',
        'External Breach Notifications (`GDPR 72h`, `SEC 4 business days`, PR, Law Enforcement) -> Escalate strictly through **Legal Counsel, DPO, and Executive Leadership**.',
      ],
      cautions: [
        'Security analysts **never** self-approve business risk acceptance or delete valid CVEs to boost SLA percentages.',
        'Never stop Root-Cause Analysis at "user clicked a link"—document systemic control gaps (missing DMARC `p=reject`, FIDO2 MFA, egress filtering).',
      ],
      checklist: [
        'Tailor reports to audience: **Board/CFO** = business risk, SLA %, & investment trade-offs; **Engineering** = grouped CVEs, patches & verify steps.',
        'Pair patch-compliance % with **Asset Scan Coverage %** so shadow-IT subnets cannot mask unpatched exposure.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = CYSA_DOMAINS[idx];
    return {
      id: `cysa-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    ['Pyramid of Pain', 'Threat-detection hierarchy ranking indicators from trivial-to-rotate (hashes, IPs, domains) up to adversary TTPs that impose maximum re-engineering cost.', 1],
    ['Diamond Model of Intrusion Analysis', 'Structured analytic framework linking four core vertices—Adversary, Capability, Infrastructure, and Victim—to pivot across intrusion campaigns.', 1],
    ['Sigma Rule', 'Vendor-neutral YAML detection format for structured SIEM and OS logs that compiles into Splunk SPL, Sentinel KQL, or Elastic queries.', 1],
    ['YARA Rule', 'Pattern-matching detection tool scanning files, binaries, and process memory using string/hex signatures and boolean conditions such as uint16(0) == 0x5A4D.', 1],
    ['Living-off-the-Land Binary (LOLBin)', 'Microsoft- or OS-signed native utility (powershell, certutil, mshta, rundll32, wmic) abused by attackers to download or execute payloads stealthily.', 1],
    ['Beacon Jitter', 'Configured random percentage variance (+/- %) added to Command-and-Control sleep intervals to evade naive fixed-periodicity network detection.', 1],
    ['DMARC (Domain-based Message Authentication, Reporting & Conformance)', 'DNS email policy enforcing domain alignment between the visible RFC 5322 From header and authenticated SPF/DKIM domains (p=none/quarantine/reject).', 1],
    ['Kerberoasting', 'Post-exploitation credential attack (Event ID 4769, encryption 0x17) requesting RC4 service tickets for AD SPNs to crack service passwords offline.', 1],
    ['Credentialed Vulnerability Scan', 'Authenticated assessment logging into targets via least-privilege SSH/SMB/WMI to verify exact patch levels and eliminate backported-banner false positives.', 2],
    ['Passive Vulnerability Discovery', 'Zero-packet traffic analysis over SPAN/TAP ports used to inventory fragile ICS/SCADA PLCs and medical IoT devices without risking crashes.', 2],
    ['Software Composition Analysis (SCA)', 'Automated DevSecOps scan auditing package lockfiles and Software Bills of Materials (SBOMs) for known CVEs in open-source dependencies.', 2],
    ['Exploit Prediction Scoring System (EPSS)', 'Data-driven FIRST metric (0.00 to 1.00) estimating the probability that a CVE will be exploited in the wild within the next 30 days.', 2],
    ['CISA Known Exploited Vulnerabilities (KEV)', 'Authoritative U.S. CISA catalog of CVEs confirmed under active real-world exploitation, serving as a top-tier patching trigger.', 2],
    ['CVSS Scope Changed (S:C)', 'CVSS vector state where exploiting a vulnerability in one security authority impacts resources governed by a separate security authority (e.g., XSS or VM escape).', 2],
    ['Server-Side Request Forgery (SSRF)', 'Web flaw tricking an application server into issuing HTTP requests to internal targets or cloud metadata endpoints (169.254.169.254); mitigated via allowlists and IMDSv2.', 2],
    ['Compensating Control', 'Alternative technical safeguard (WAF virtual patch, microsegmented VLAN ACL, MFA jump host) reducing risk when immediate patching is operationally infeasible.', 2],
    ['EDR Host Network Containment', 'Incident-response isolation blocking all host network traffic except encrypted management comms to the EDR console while preserving live volatile RAM.', 3],
    ['Order of Volatility (RFC 3227)', 'Forensic collection sequence capturing ephemeral CPU/RAM/network state prior to persistent disk images, remote logs, and archival backups.', 3],
    ['Hardware Write-Blocker', 'Forensic bridge blocking all OS write/modification commands to suspect storage media during bit-stream acquisition so SHA-256 hashes match exactly.', 3],
    ['Chain of Custody', 'Signed chronological evidentiary log recording every person, timestamp, storage location, transfer purpose, and cryptographic hash from seizure to trial.', 3],
    ['Legal Hold', 'Formal directive issued by Legal Counsel suspending routine data, email, and log retention deletion to preserve relevant evidence.', 3],
    ['Timestomping', 'Anti-forensic manipulation backdating NTFS $STANDARD_INFORMATION file timestamps while leaving kernel-managed $FILE_NAME MFT entries unchanged.', 3],
    ['Volatility malfind', 'Memory-forensics plugin scanning process Virtual Address Descriptors (VADs) for anonymous RWX memory segments containing injected shellcode or reflective DLLs.', 3],
    ['Golden Ticket Persistence', 'Forged Kerberos Ticket-Granting Ticket signed with a stolen Active Directory krbtgt hash; evicted only by resetting the krbtgt password twice.', 3],
    ['Time-Bound Risk Exception', 'Executive-signed Risk Register waiver approving temporary SLA deferral of a vulnerability backed by documented justification, compensating controls, and an expiry date.', 4],
    ['Out-of-Band (OOB) Communication', 'Pre-provisioned, encrypted incident-coordination channel completely independent of corporate AD, email, and chat so active intruders cannot eavesdrop.', 4],
    ['Dwell Time', 'Total duration an adversary remains undetected (and uncontained) inside a victim environment from initial compromise to detection/eviction.', 4],
    ['Mean Time to Detect (MTTD)', 'Operational SOC KPI measuring average elapsed time between the start of malicious activity and generation/discovery of a security alert.', 4],
    ['Mean Time to Respond (MTTR)', 'Operational SOC KPI measuring average elapsed time from incident detection through full containment, eradication, and validated service restoration.', 4],
    ['Alert Precision', 'Detection-fidelity metric calculated as True Positives divided by (True Positives + False Positives), quantifying what share of fired alerts are actionable.', 4],
  ];

  return entries.map(([term, definition, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `cysa-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      aliases: [],
      domainId: ch.domainId,
      chapterIds: [ch.id],
      occurrenceRecords: [{ chapterId: ch.id, occurrences: 1 }],
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'cysa-mc-01',
      domainId: 'cysa-d1-secops',
      title: 'Mixing Up Sigma, YARA & Suricata Substrates or Correlating Unnormalized Local Timestamps',
      pattern: 'Writing YARA rules to query JSON CloudTrail logs, placing packet sensors outside outbound PAT firewalls, or ordering cross-timezone logs without converting to UTC.',
      diagnosis: 'Conflating file/RAM byte matching (YARA) with structured log rules (Sigma) and packet inspection (Suricata), and overlooking NAT/NTP normalization.',
      repairSteps: [
        'Convert every timestamp to **ISO 8601 UTC** (`Local - Offset`) and capture flows **pre-NAT** so private workstation IPs remain visible.',
        'Select **Sigma** for SIEM/OS event logs, **YARA** (`uint16(0) == 0x5A4D`) for PE binaries and RAM dumps, and **Suricata/Snort** for live packets/PCAPs.',
        'Revoke **OAuth app consents** and session refresh tokens explicitly in the IdP—password resets alone leave token grants active.',
      ],
      chapterNumber: 1,
    },
    {
      id: 'cysa-mc-02',
      domainId: 'cysa-d2-vuln',
      title: 'Prioritizing Raw CVSS Base Score Over CISA KEV + EPSS & Probing Fragile ICS/OT Assets',
      pattern: 'Patching an isolated CVSS 9.8 lab tool (EPSS 0.01) ahead of an internet-facing CVSS 7.8 CISA KEV gateway (EPSS 0.92), or running active Nmap scripts on live SCADA PLCs.',
      diagnosis: 'Treating intrinsic CVSS severity as real-world exploit probability and ignoring embedded TCP-stack fragility on operational technology.',
      repairSteps: [
        'Rank remediation by **CISA KEV (active exploitation) + high EPSS (30-day probability) + internet reachability + data sensitivity** before raw CVSS score.',
        'Use **Passive SPAN/TAP traffic analysis** and vendor advisories on fragile ICS/SCADA PLCs and clinical IoT; use **Credentialed SSH/WMI scans** on IT servers to eliminate backport false positives.',
        'Pair **SAST** (first-party code), **SCA/SBOM** (open-source transitive libraries), and **DAST** (runtime HTTP) in CI/CD.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'cysa-mc-03',
      domainId: 'cysa-d2-vuln',
      title: 'Confusing Web/Cloud Attack Vectors (SSRF vs CSRF vs XSS vs IDOR) & Mitigation vs Remediation',
      pattern: 'Recommending SameSite cookies for `169.254.169.254` metadata theft, input quote-stripping for SQLi, or calling a WAF virtual patch "full remediation."',
      diagnosis: 'Blurring server-side outbound fetches (SSRF) with browser-forged requests (CSRF), and equating compensating mitigations with code-level fixes.',
      repairSteps: [
        'Block **SSRF (`169.254.169.254`)** with strict outbound URL allowlists + cloud **IMDSv2**; fix **SQLi** with parameterized prepared statements; fix **IDOR/BOLA** with server-side per-object ownership checks.',
        'Classify WAF virtual patches and VLAN jump-host ACLs accurately as **Compensating Controls (Mitigation)** until the vendor patch (**Remediation**) is verified by rescan.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'cysa-mc-04',
      domainId: 'cysa-d3-ir',
      title: 'Pulling Power on Live Malware Hosts or Eradicating Footholds Before Scoping Blast Radius',
      pattern: 'Unplugging power on a ransomware/fileless PowerShell host (wiping RAM), or reimaging the first spotted workstation before enumerating compromised domain accounts.',
      diagnosis: 'Violating RFC 3227 Order of Volatility and NIST SP 800-61 containment-before-eradication discipline.',
      repairSteps: [
        'Isolate infected hosts immediately via **EDR Host Network Containment** while keeping power **ON** to capture RAM (`winpmem/LiME`, Volatility `malfind`), sockets, and keys.',
        'Acquire disks via a **Hardware Write-Blocker**, verify **SHA-256 bit-stream hashes**, log **Chain of Custody**, and work exclusively on a forensic clone.',
        'Compare NTFS `$STANDARD_INFORMATION` vs kernel `$FILE_NAME` to catch **timestomping**, and check **adversary dwell time** before trusting recent backups!',
      ],
      chapterNumber: 3,
    },
    {
      id: 'cysa-mc-05',
      domainId: 'cysa-d4-reporting',
      title: 'Discussing IR Eviction on Compromised Email/Chat or Self-Approving Indefinite Risk Waivers',
      pattern: 'Coordinating domain-wide password resets over compromised Exchange/Slack, or suppressing overdue Critical CVEs at a developer\'s verbal request.',
      diagnosis: 'Overlooking adversary surveillance of corporate identity/comms and blurring security-analyst advisory duties with executive risk-owner authority.',
      repairSteps: [
        'Switch IR coordination immediately to pre-staged encrypted **Out-of-Band (OOB)** channels whenever AD, SSO, email, or corporate chat may be compromised.',
        'Route patch deferrals through a formal, **time-bound Risk Exception** backed by compensating controls and signed by an **authorized executive risk owner** in the Risk Register.',
        'Escalate external breach notices (`GDPR 72h`, `SEC 4d`, media, law enforcement) strictly through **Legal Counsel, DPO, and Executive Leadership**.',
      ],
      chapterNumber: 4,
    },
    {
      id: 'cysa-mc-06',
      domainId: 'cysa-d4-reporting',
      title: 'Conflating MTTD, MTTA, MTTR & Dwell Time or Hiding Shadow-IT Blind Spots Behind Patch %',
      pattern: 'Reporting a 4-minute MTTA as "4-minute detection" after a 12-day silent intrusion, or boasting 99% patch compliance when 28% of subnets are unscanned.',
      diagnosis: 'Mixing alert-queue pickup speed (MTTA) with compromise-to-alert latency (MTTD), and ignoring denominator scan coverage.',
      repairSteps: [
        'Track **MTTD** (`Compromise -> Alert`), **MTTA** (`Alert -> Triage`), **MTTR** (`Alert -> Contained/Recovered`), and **Precision** (`TP / [TP + FP]`) as distinct metrics.',
        'Always pair SLA patch compliance % with **Continuous Asset Discovery & Scan Coverage %**.',
        'Push Root-Cause Analysis past "user clicked phishing" to systemic technical guardrails (DMARC `p=reject`, FIDO2 MFA, least privilege).',
      ],
      chapterNumber: 4,
    },
  ];

  const misconceptionFamilies = specs.map((s) => ({
    id: s.id,
    domainId: s.domainId,
    title: s.title,
    pattern: s.pattern,
    diagnosis: s.diagnosis,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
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
    references: chapterReferences(s.chapterNumber),
    unscored: true,
    releaseEligible: false,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildCysaWorkshops() {
  return [
    {
      id: 'cysa-ws-01',
      title: 'Multi-Source SIEM UTC Correlation, LOLBin Deobfuscation & Sigma Tuning Lab',
      taskType: 'CompTIA CySA+ CS0-003 SOC Detection & Triage Workshop',
      domainId: 'cysa-d1-secops',
      topicIds: ['CYSA1.1', 'CYSA1.2', 'CYSA1.3', 'CYSA1.4'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored UTC log timeline normalization, Base64 decoding & alert precision review',
      prompt: 'Reconstruct an intrusion timeline across three timezones, decode an obfuscated PowerShell stager, map observed adversary TTPs to MITRE ATT&CK, and tune a noisy Sigma rule.',
      stimulus: 'Telemetry Excerpts:\n1. Workstation `FIN-WS-14` (`UTC-05:00`) Sysmon Event ID 1 at `2026-11-10T14:22:10-05:00`: `ParentImage: winword.exe` -> `CommandLine: powershell.exe -nop -w hidden -enc SUVYIChOZXctT2JqZWN0IE5ldC5XZWJDbGllbnQp`.\n2. Pre-NAT Zeek HTTP sensor (`UTC`) logs outbound POSTs from `10.24.8.14` to `198.51.100.77:443` every `48–72 seconds` starting at `2026-11-10T19:24:05Z`.\n3. Domain Controller `DC-01` (`UTC+01:00`) logs Security Event ID `4769` (`TicketEncryptionType: 0x17`) from `FIN-WS-14` at `2026-11-10T20:27:30+01:00`.\n4. Current Sigma rule for Event ID 4688 generated `45` True Positives and `135` False Positives from `SCCM` client scripts.',
      taskParts: [
        'Part A (UTC Timeline & Pre-NAT Attribution): Convert all three timestamps to ISO 8601 UTC, compute exact elapsed seconds between execution, C2 beaconing, and Event ID 4769, and explain why pre-NAT Zeek placement was decisive.',
        'Part B (Payload & ATT&CK Mapping): Decode the Base64 PowerShell string, infer the nominal C2 sleep interval and jitter %, and identify the credential attack indicated by Event ID 4769 (`0x17`).',
        'Part C (Sigma Tuning & Precision Math): Compute current alert precision (`45 TP / 180 total`) and write a Sigma `not filter_sccm` refinement raising precision above `85%`.',
      ],
      planningFrame: [
        'Normalize `14:22:10-05:00` (`19:22:10Z`), `19:24:05Z`, and `20:27:30+01:00` (`19:27:30Z`) onto a single UTC axis.',
        'Decode `SUVYIChOZXctT2JqZWN0IE5ldC5XZWJDbGllbnQp` -> `IEX (New-Object Net.WebClient)` and solve `[48, 72] = 60 +/- 20%`.',
        'Map `4769 + 0x17` to Kerberoasting (`T1558.003`) and calculate `45 / (45 + 135) = 25%` precision.',
      ],
      successCriteria: [
        'Orders events accurately in UTC (`19:22:10Z -> +115s -> 19:24:05Z -> +205s -> 19:27:30Z`) and explains pre-NAT RFC 1918 source attribution.',
        'Identifies macro-spawned fileless PowerShell, `60s` C2 beaconing with `20%` jitter, and RC4 Kerberoasting mitigated via gMSA + AES-only.',
        'Computes `25.0%` baseline precision and specifies a signed-parent/path Sigma exclusion block.',
      ],
      sampleOutline: '1. UTC Timeline: 19:22:10Z (Sysmon Word->PS) -> 19:24:05Z (+115s Zeek C2) -> 19:27:30Z (+205s DC 4769).\n2. TTPs: Base64 decodes to IEX WebClient cradle; [48s,72s] = 60s sleep +/-20% jitter; 4769 0x17 = Kerberoasting.\n3. Sigma Precision: 45/180 = 25.0%; adding signed C:\\Windows\\CCM\\ parent exclusion cuts FPs to 5 -> 45/50 = 90.0% precision.',
      scoringNotes: 'Unscored CySA+ SOC triage workshop; verify UTC arithmetic, ATT&CK mapping, and TP/(TP+FP) precision math.',
      references: chapterReferences(1),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'cysa-ws-02',
      title: 'CVSS v3.1 + EPSS + CISA KEV Prioritization, SSRF Remediation & OT Compensating Controls Lab',
      taskType: 'CompTIA CySA+ CS0-003 Vulnerability Management Workshop',
      domainId: 'cysa-d2-vuln',
      topicIds: ['CYSA2.1', 'CYSA2.3', 'CYSA2.4', 'CYSA2.5'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored CVSS/EPSS risk ranking & cloud/OT mitigation architecture review',
      prompt: 'Rank three enterprise vulnerability findings using CVSS, EPSS, CISA KEV, and asset exposure, remediate an AWS EC2 metadata SSRF flaw, and design safe assessment + compensating controls for unpatchable SCADA PLCs.',
      stimulus: 'Vulnerability Queue:\n- Finding A (`DMZ-VPN-01`, internet-facing): `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N` (`7.5–9.1`), `EPSS = 0.94`, **listed in CISA KEV**.\n- Finding B (`DEV-BUILD-09`, isolated VLAN): `CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:C/C:H/I:H/A:H` (`8.8`), `EPSS = 0.01`, not in KEV.\n- Finding C (`APP-API-02`, public checkout): `/preview?target=http://169.254.169.254/latest/meta-data/iam/` returned temporary AWS role credentials during DAST.\n- Operational Constraint: Manufacturing VLAN `10.90.0.0/24` hosts 18 legacy Modbus PLCs whose firmware cannot be patched for 90 days and crashed during last quarter\'s active scan.',
      taskParts: [
        'Part A (Priority Queue): Rank Findings A, B, and C for immediate emergency action, justifying why CISA KEV + EPSS + internet reachability override raw CVSS comparisons.',
        'Part B (Cloud SSRF Fix): Remediate Finding C at both the application code layer and the AWS EC2 instance metadata layer.',
        'Part C (ICS/PLC Discovery & Compensating Controls): Specify a zero-probe vulnerability discovery method and layered technical compensating controls for VLAN `10.90.0.0/24`.',
      ],
      planningFrame: [
        'Rank Finding A (KEV + EPSS 0.94 + DMZ) & Finding C (live IAM credential exposure via SSRF) ahead of isolated local Finding B.',
        'Combine strict server-side URL scheme/host allowlisting with EC2 `IMDSv2` (`HttpTokens: required`, hop limit `1`) + least-privilege IAM role.',
        'Replace active PLC scanning with passive SPAN traffic monitoring + microsegmented Modbus firewall ACLs + MFA jump host.',
      ],
      successCriteria: [
        'Explains CVSS vector elements (`AV:N/PR:N/UI:N` vs `AV:L/PR:L` and `S:C`) alongside EPSS and CISA KEV.',
        'Details why `IMDSv2` blocks classic GET-based SSRF by requiring a session-oriented `PUT` token header.',
        'Distinguishes compensating mitigation on the PLC VLAN from full firmware remediation and requires a verification rescan on patched IT hosts.',
      ],
      sampleOutline: '1. Priority: Finding A & C immediate emergency (24-48h) due to active KEV/EPSS 0.94 & live SSRF IAM exposure; Finding B scheduled standard cycle.\n2. SSRF Fix: Enforce strict domain allowlist + block RFC 1918/link-local `169.254.169.254` + mandate EC2 IMDSv2 + rotate exposed STS keys.\n3. OT PLCs: Passive SPAN analyzer + vendor CVE advisories; isolate `10.90.0.0/24` behind industrial firewall allowlisting HMI IPs + MFA jump host.',
      scoringNotes: 'Unscored CySA+ vulnerability workshop; confirm KEV/EPSS logic, IMDSv2 mechanics, and passive OT controls.',
      references: chapterReferences(2),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'cysa-ws-03',
      title: 'NIST SP 800-61 Containment, Volatile-First DFIR, Timestomping & Dwell-Safe Recovery Lab',
      taskType: 'CompTIA CySA+ CS0-003 Incident Response & Forensics Workshop',
      domainId: 'cysa-d3-ir',
      topicIds: ['CYSA3.1', 'CYSA3.2', 'CYSA3.3', 'CYSA3.4', 'CYSA3.5'],
      estimatedMinutes: 30,
      calculatorUse: 'Unscored DFIR collection ordering, artifact triage & AD recovery plan',
      prompt: 'Direct live containment and admissible RFC 3227 evidence acquisition on a compromised enterprise server, interpret Volatility and NTFS `$MFT` artifacts, and design a clean Active Directory + backup recovery sequence.',
      stimulus: 'Incident Brief:\n- At `02:10Z` on `Nov 18`, EDR flags injected RWX memory inside `svchost.exe` on `APP-SRV-04` and lateral `Logon Type 3` + `Event ID 7045` (`ADMIN$`) activity toward `DC-02`.\n- Preliminary NTFS `$MFT` triage on `APP-SRV-04` shows `C:\\inetpub\\wwwroot\\health.aspx` has `$STANDARD_INFORMATION` Created = `2021-04-12`, while `$FILE_NAME` Created = `2026-11-04T03:19:00Z`.\n- Evidence also confirms the threat actor dumped `ntds.dit` (`krbtgt` hash compromised) on `Nov 12`. Nightly full VM backups exist from `Nov 1` through `Nov 17`.',
      taskParts: [
        'Part A (Containment & RFC 3227 Acquisition): Specify immediate containment on `APP-SRV-04` without destroying volatile evidence, then list the exact collection, write-blocking, SHA-256 hashing, Legal Hold, and Chain of Custody steps.',
        'Part B (Memory & NTFS Artifact Interpretation): Explain the `Logon Type 3 + 7045` chain, Volatility `malfind` findings, and the `$STANDARD_INFORMATION` vs `$FILE_NAME` discrepancy on `health.aspx`.',
        'Part C (Coordinated Eradication & Safe Backup Cutover): Select which backup range is uncontaminated by the web shell, specify how to evict a forged Kerberos Golden Ticket, and outline Phase 4 follow-up.',
      ],
      planningFrame: [
        'Engage EDR network isolation (power ON!) + switch to Out-of-Band comms -> dump RAM + sockets -> write-blocked bit-stream disk image + SHA-256 hash.',
        'Identify `Nov 4` as true compromise onset (`$FILE_NAME` proves timestomping of `$SI`), meaning `Nov 4–17` VM backups contain `health.aspx`!',
        'Rebuild from gold image / `<= Nov 3` validated data + patch web CVE + reset `krbtgt` password TWICE across replication.',
      ],
      successCriteria: [
        'Preserves volatile RAM prior to disk imaging and mandates analysis on a hash-verified forensic clone.',
        'Correctly diagnoses PsExec-style SMB lateral movement and `$MFT` anti-forensic timestomping (`14-day` dwell time).',
        'Avoids re-infection from `Nov 4–17` snapshots and specifies resetting `krbtgt` twice plus revoking active sessions/OAuth tokens.',
      ],
      sampleOutline: '1. Contain & Collect: OOB channel + Legal Hold + EDR host quarantine (keep running); capture RAM/sockets first, then write-blocked disk image + SHA-256 + Chain of Custody.\n2. Artifacts: Type 3 + 7045 = SMB service lateral movement; Volatility malfind = reflective memory injection; $SI 2021 vs $FN Nov 4 = timestomped web shell.\n3. Eradicate & Recover: Reject Nov 4-17 OS images; rebuild from clean gold image + patch root CVE + restore validated data; reset krbtgt TWICE + all privileged credentials; run Phase 4 blameless review.',
      scoringNotes: 'Unscored CySA+ DFIR workshop; verify volatile-first order, $MFT timestomping logic, and double krbtgt reset.',
      references: chapterReferences(3),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'cysa-ws-04',
      title: 'SOC KPI Calculations (MTTD/MTTA/MTTR), Risk Exception Governance & Executive Breach Brief',
      taskType: 'CompTIA CySA+ CS0-003 Reporting, Governance & Metrics Workshop',
      domainId: 'cysa-d4-reporting',
      topicIds: ['CYSA4.1', 'CYSA4.3', 'CYSA4.4', 'CYSA4.5'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored MTTD/MTTA/MTTR, SLA %, ALE & regulatory reporting exercise',
      prompt: 'Compute quarterly SOC performance metrics and quantitative risk (SLE/ALE), govern an overdue legacy patch request properly, and draft a concise Board/Legal incident communication plan.',
      stimulus: 'Quarterly Operations Dataset:\n- Five confirmed intrusions recorded Compromise-to-Alert intervals of `30, 45, 60, 25, 40 min`; Alert-to-Triage-Start intervals of `6, 4, 8, 5, 7 min`; and Alert-to-Containment intervals of `80, 110, 95, 75, 90 min`.\n- Critical Vulnerability SLA (`<= 7 days`): `57` of `60` Critical CVEs remediated on time; `3` reside on a `$400,000` clinical scheduling appliance (`EF = 0.25`, `ARO = 0.50`) whose vendor patch ships in `45 days`.\n- During Incident #5, `12,500` EU customer records were exfiltrated from a CRM database.',
      taskParts: [
        'Part A (Metrics & Risk Math): Calculate exact `MTTD`, `MTTA`, `MTTR`, Critical SLA compliance `%`, Single Loss Expectancy (`SLE`), and Annualized Loss Expectancy (`ALE`).',
        'Part B (Risk Exception Governance): Define the exact Risk Register exception workflow and compensating controls for the `3` overdue clinical CVEs.',
        'Part C (Stakeholder & Regulatory Communication): Route the `12,500` EU-record breach to the proper internal authorities, cite the statutory GDPR notification window, and contrast the Board summary against the Engineering report.',
      ],
      planningFrame: [
        'Compute `MTTD = 200/5 = 40 min`, `MTTA = 30/5 = 6 min`, `MTTR = 450/5 = 90 min`, `SLA = 57/60 = 95.0%`, `SLE = $100,000`, `ALE = $50,000`.',
        'Prepare a 45-day time-bound Risk Exception with VLAN/WAF/MFA compensating controls for executive risk-owner signature.',
        'Engage Legal Counsel + DPO immediately for GDPR `72-hour` supervisory authority assessment and separate Board vs Engineering deliverables.',
      ],
      successCriteria: [
        'Calculates all six quantitative metrics accurately (`40 min`, `6 min`, `90 min`, `95.0%`, `$100,000`, `$50,000`).',
        'Refuses silent CVE suppression and assigns risk-acceptance sign-off strictly to authorized executive/business risk owners.',
        'Routes regulatory/media disclosures through Legal, DPO, and Corporate Communications while framing systemic RCA.',
      ],
      sampleOutline: '1. Math: MTTD = 40 min; MTTA = 6 min; MTTR = 90 min; Critical SLA = 95.0% (57/60); SLE = $400k * 0.25 = $100,000; ALE = $100k * 0.50 = $50,000.\n2. Exception: Log 45-day time-bound Risk Register exception signed by executive risk owner, backed by microsegmented ACLs + WAF virtual patch + rescan upon patch release.\n3. Comms: Notify Legal & DPO immediately (GDPR 72-hour window); deliver business/regulatory impact & $50k ALE context to Board, and exact CRM query/IAM fixes to Engineering.',
      scoringNotes: 'Unscored CySA+ reporting workshop; verify MTTD/MTTA/MTTR/ALE calculations and GDPR/Risk-Register governance.',
      references: chapterReferences(4),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const specs = [
    ['Why must SOC packet/NetFlow sensors inspect traffic pre-NAT and normalize clocks to UTC?', 'Outbound PAT collapses internal hosts into one public IP, hiding the infected workstation; authenticated NTP + UTC normalization prevents cross-timezone clock skew from inverting intrusion timelines.', 1],
    ['How do C2 beacon jitter and LOLBin parent-child anomalies expose stealthy endpoint compromises?', 'Attackers add +/- percentage jitter (e.g., 60s +/- 20% = 48-72s) to HTTPS/DNS heartbeats and abuse signed OS binaries (winword.exe -> powershell.exe -enc, certutil, mshta) for fileless execution.', 1],
    ['Which indicator layer sits at the apex of Bianco\'s Pyramid of Pain, and why?', 'Adversary Tactics, Techniques, and Procedures (TTPs, mapped in MITRE ATT&CK) sit at the apex because rotating hashes, IPs, or domains is cheap, whereas behavioral detections force full tradecraft redesign.', 1],
    ['How do Sigma, YARA, and Suricata differ in telemetry substrate?', 'Sigma provides vendor-neutral YAML rules for structured SIEM/OS logs; YARA scans files, PE binaries (uint16(0) == 0x5A4D), and RAM; Suricata/Snort inspect live network packets and PCAP streams.', 1],
    ['How do SPF, DKIM, and DMARC work together, and why don\'t password resets stop OAuth consent phishing?', 'SPF authorizes sender IPs, DKIM cryptographically signs mail, and DMARC enforces From-header alignment (p=reject); illicit OAuth app grants issue persistent tokens that must be revoked explicitly in the IdP.', 1],
    ['When should an analyst choose credentialed scans, endpoint agents, or passive SPAN vulnerability discovery?', 'Use credentialed SSH/WMI scans on servers to verify patch truth and cut backport false positives, agents on roaming laptops, and passive zero-packet SPAN monitoring on fragile ICS/SCADA PLCs.', 2],
    ['How do SAST, DAST, and SCA complement one another in a CI/CD pipeline?', 'SAST statically inspects first-party source code pre-build, DAST tests running HTTP endpoints externally for runtime/auth flaws, and SCA audits dependency lockfiles/SBOMs for vulnerable open-source libraries.', 2],
    ['How should an analyst combine CVSS, EPSS, and CISA KEV when prioritizing patches?', 'Prioritize CVEs listed in CISA KEV (confirmed active exploitation) and high EPSS (30-day exploit probability) on internet-exposed crown-jewel assets ahead of isolated higher-CVSS vulnerabilities.', 2],
    ['What does Scope Changed (S:C) mean in CVSS v3.1, and how is cloud metadata SSRF mitigated?', 'S:C means a bug in one security component impacts a separate authority (e.g., XSS in victim browser or VM escape); block 169.254.169.254 SSRF with strict URL allowlists and session-oriented IMDSv2.', 2],
    ['How does a compensating control differ from vulnerability remediation?', 'Remediation eliminates the underlying CVE via patching or code removal (verified by rescan), whereas compensating controls (WAF virtual patch, VLAN microsegmentation, MFA jump host) mitigate risk when patching is delayed.', 2],
    ['Which Windows event IDs and logon types signal PsExec/SMB lateral movement across servers?', 'Rapid Security Event ID 4624 Logon Type 3 (network SMB/NTLM) followed by System Event ID 7045 (new service installation from ADMIN$) indicates PsExec-style remote execution.', 3],
    ['Why does NIST SP 800-61 prioritize EDR network containment over pulling power on a live host?', 'EDR host isolation blocks lateral SMB and outbound C2 immediately while keeping the machine powered on so volatile RAM, injected shellcode, and encryption keys survive for forensic capture.', 3],
    ['What is the RFC 3227 Order of Volatility, and how is disk evidence admissibility preserved?', 'Collect CPU registers/cache -> RAM/live sockets/ARP -> disk/swap -> remote logs -> archival backups; image disks through a hardware write-blocker, verify SHA-256 hashes, log Chain of Custody, and analyze a clone.', 3],
    ['How do Volatility malfind and NTFS $MFT ($SI vs $FN) expose stealthy adversary tradecraft?', 'Volatility malfind uncovers anonymous RWX memory segments holding reflective DLLs/shellcode, while $STANDARD_INFORMATION dates years older than kernel-managed $FILE_NAME timestamps prove anti-forensic timestomping.', 3],
    ['Why must responders compare adversary dwell time against backup dates and reset krbtgt twice?', 'Restoring backups taken after initial compromise re-deploys implanted web shells/backdoors, and Active Directory Golden Tickets remain valid until the krbtgt account password is reset twice across replication.', 3],
    ['How must an analyst handle a business request to defer a Critical patch past its SLA deadline?', 'Never hide or self-accept findings; document business justification, quantified risk, mandatory compensating controls, and an expiration date in a Risk Register exception signed by an authorized executive risk owner.', 4],
    ['How do teams remediate vulnerabilities under strict 99.99% uptime SLAs versus End-of-Life (EOL) OS constraints?', 'Meet 99.99% SLAs (4.32 min/mo budget) using CAB-approved HA rolling node drains or Blue/Green deploys; isolate unpatchable EOL systems in microsegmented VLANs while funding formal replacement.', 4],
    ['Why are Out-of-Band (OOB) channels mandatory during AD/email breaches, and who owns regulatory notices?', 'Attackers inside Exchange, AD, or Slack can watch IR plans live unless responders use independent encrypted OOB channels; external GDPR (72h), SEC (4d), PR, and law-enforcement notices route strictly via Legal/Executive teams.', 4],
    ['How should post-incident reports differ between the Board of Directors and IT Engineering?', 'Executive/Board briefings focus on operational/financial impact, regulatory posture, SLA trends, and investment trade-offs, whereas Engineering reports deliver deduplicated CVEs, affected hosts, patches, and verification steps.', 4],
    ['How do MTTD, MTTA, MTTR, and Alert Precision differ across SOC performance reporting?', 'MTTD averages compromise-to-alert time, MTTA averages alert-to-triage pickup, MTTR averages detection-to-recovery time, and Alert Precision = TP / (TP + FP) measures actionable detection fidelity.', 4],
  ];

  return specs.map(([front, back, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `cysa-fc-${String(idx + 1).padStart(2, '0')}`,
      front,
      back,
      domainId: ch.domainId,
      domain: ch.domain,
      chapterId: ch.id,
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      title: 'Domain 1 SecOps Anchor: UTC-PRE-NAT / SIGMA-YARA-SURICATA / DMARC-OAUTH',
      mnemonic: 'UTC-TAP / S-Y-S / TTP-APEX',
      content: 'Normalize all logs to UTC (`Local - Offset`) and capture pre-NAT internal IPs via TAPs. Sigma = SIEM logs, YARA = PE/RAM (`0x5A4D` MZ), Suricata = packets. Hunt TTPs at Pyramid apex; `4769 + 0x17` = Kerberoasting; DMARC `p=reject` aligns From; revoke OAuth grants explicitly!',
      tags: ['utc-normalization', 'sigma-yara-suricata', 'pyramid-of-pain', 'dmarc-oauth'],
    },
    {
      title: 'Domain 2 Vuln Mgmt Anchor: KEV+EPSS>CVSS / PASSIVE-OT / SAST-SCA-DAST / IMDSv2',
      mnemonic: 'KEV-EPSS / SPAN-PLC / IMDSv2',
      content: 'Prioritize CISA KEV + high EPSS + internet-facing crown jewels over raw CVSS. Credentialed scans fix Linux backport FPs; Passive SPAN protects fragile ICS/PLCs. SAST = code, SCA/SBOM = OSS libs, DAST = runtime HTTP. Block `169.254.169.254` SSRF with allowlists + IMDSv2; WAF/ACL = Compensating Control!',
      tags: ['kev-epss-cvss', 'passive-ics-scan', 'sca-sbom', 'ssrf-imdsv2'],
    },
    {
      title: 'Domain 3 DFIR Anchor: CONTAIN-ON / RAM-BEFORE-DISK / WRITE-BLOCK-SHA256 / $SI-$FN',
      mnemonic: 'EDR-ON / RFC3227 / KRBTGTx2',
      content: 'Contain via EDR network quarantine with power ON! RFC 3227: Registers -> RAM/Sockets -> Write-Blocked Disk (`SHA-256` + Chain of Custody + Legal Hold, analyze clone) -> Remote Logs -> Backups. `$SI < $FN` = Timestomping; `4624 Type 3 + 7045` = SMB lateral; check Dwell Time vs backups; reset `krbtgt` TWICE!',
      tags: ['edr-containment', 'order-of-volatility', 'mft-timestomping', 'golden-ticket'],
    },
    {
      title: 'Domain 4 Reporting Anchor: EXEC-RISK-SIGN / OOB-COMMS / LEGAL-72H / MTTD-MTTA-MTTR',
      mnemonic: 'EXEC-WAIVER / OOB / D-A-R-TP',
      content: 'Overdue patches require time-bound Risk Register exceptions with compensating controls signed by Executive Risk Owners (never suppressed!). Use Out-of-Band comms if AD/mail is breached; route GDPR (72h), SEC (4d) & PR via Legal/DPO. `MTTD` (detect), `MTTA` (triage), `MTTR` (recover), `Precision = TP/(TP+FP)`!',
      tags: ['risk-exception', 'out-of-band-comms', 'gdpr-legal-notice', 'mttd-mttr-metrics'],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = CYSA_DOMAINS[idx];
    const chapter = chapters[idx];
    return {
      id: `cysa-aid-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      mnemonic: spec.mnemonic,
      content: spec.content,
      tags: spec.tags,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const dom = CYSA_DOMAINS[chIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = dom.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `cysa-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: dom.id,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[chIdx * 5 + secIdx]?.id || '',
        memoryAidId: memoryAids[chIdx]?.id || '',
        quickReferenceId: quickReference[chIdx]?.id || '',
        diagramId: diagrams[chIdx]?.id || '',
        playbookId: playbooks[Math.min(playbooks.length - 1, chIdx)]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...CYSA_DOMAINS.map((dom, idx) => {
      const chId = chapters[idx].id;
      const chItems = items.filter((it) => (it.chapterIds || []).includes(chId)).slice(0, 20).map((it) => it.id);
      return {
        id: `cysa-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Domain ${dom.number} Mastery Block: ${dom.shortLabel}`,
        sessionType: 'CompTIA CySA+ domain mastery block',
        durationMinutes: 55,
        domainId: dom.id,
        purpose: `Master ${dom.label} (${dom.weight}%) across 5 lessons, 5 flashcards, 5 inline checks, and ${chItems.length} scenario-based CS0-003 items.`,
        itemIds: chItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Study domain lessons & matrices', durationMinutes: 15, action: `Read all five sections of "${dom.label}" and review SOC/DFIR decision tables.` },
          { order: 2, id: 'retrieval', label: 'Active flashcard recall', durationMinutes: 8, action: 'Recall all 5 domain flashcards aloud before revealing answers.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 7, action: 'Complete all 5 domain checks and inspect distractor traps.' },
          { order: 4, id: 'drill', label: 'Targeted 20-item analyst drill', durationMinutes: 25, action: `Complete ${chItems.length} linked ${dom.shortLabel} scenarios.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'cysa-session-05',
      title: 'SIEM UTC Log Triage, Payload Decoding & Sigma/YARA Detection Lab',
      sessionType: 'SOC detection & threat-hunting lab',
      durationMinutes: 50,
      domainId: 'cysa-d1-secops',
      purpose: 'Pair UTC log correlation, Base64/hex LOLBin triage, and Sigma/YARA/Suricata rule design with Workshop 1.',
      itemIds: items.filter((it) => ['CYSA1.1', 'CYSA1.2', 'CYSA1.4'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'SOC Detection & Triage Workshop', durationMinutes: 22, action: 'Complete Workshop 1 ordering UTC logs, decoding PowerShell, and computing alert precision.' },
        { order: 2, id: 'drill', label: '20-item telemetry & rule sprint', durationMinutes: 28, action: 'Solve 20 SIEM, LOLBin, ATT&CK, Sigma, YARA, and Suricata scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cysa-session-06',
      title: 'Threat Hunting, Diamond Model, Email Auth & Cloud Identity Lab',
      sessionType: 'Identity & threat-intelligence sprint',
      durationMinutes: 45,
      domainId: 'cysa-d1-secops',
      purpose: 'Master Pyramid of Pain TTP hunting, Diamond Model pivoting, SPF/DKIM/DMARC alignment, OAuth grants, and Kerberoasting.',
      itemIds: items.filter((it) => ['CYSA1.3', 'CYSA1.5'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'qr', label: 'SecOps quick-reference review', durationMinutes: 12, action: 'Review Quick Reference 1 and Playbook 1 identity/hunting heuristics.' },
        { order: 2, id: 'drill', label: '20-item threat intel & identity drill', durationMinutes: 33, action: 'Solve 20 ATT&CK, STIX/TAXII, DMARC, MFA fatigue, and OAuth scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cysa-session-07',
      title: 'CVSS/EPSS/KEV Prioritization, DevSecOps (SAST/SCA/DAST) & OWASP Lab',
      sessionType: 'Vulnerability scoring & web security lab',
      durationMinutes: 50,
      domainId: 'cysa-d2-vuln',
      purpose: 'Combine CVSS v3.1/v4.0 vector analysis, EPSS, CISA KEV, OWASP fixes (SQLi/XSS/SSRF/IDOR), and OT passive discovery.',
      itemIds: items.filter((it) => ['CYSA2.1', 'CYSA2.2', 'CYSA2.3', 'CYSA2.4'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Vulnerability Management Workshop', durationMinutes: 20, action: 'Complete Workshop 2 ranking KEV/EPSS findings and fixing AWS IMDSv2 SSRF.' },
        { order: 2, id: 'drill', label: '20-item scanning & OWASP drill', durationMinutes: 30, action: 'Solve 20 credentialed/passive scan, CVSS vector, SCA/SBOM, and web exploit items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cysa-session-08',
      title: 'NIST SP 800-61 Containment, Volatility Memory & NTFS $MFT Forensics Lab',
      sessionType: 'Incident response & DFIR lab',
      durationMinutes: 50,
      domainId: 'cysa-d3-ir',
      purpose: 'Execute live EDR containment, RFC 3227 volatile-first evidence capture, Volatility/MFT triage, and dwell-safe recovery.',
      itemIds: items.filter((it) => it.domainId === 'cysa-d3-ir').slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'DFIR & Clean Recovery Workshop', durationMinutes: 22, action: 'Complete Workshop 3 spotting $MFT timestomping and evicting Golden Tickets.' },
        { order: 2, id: 'drill', label: '20-item containment & forensics drill', durationMinutes: 28, action: 'Solve 20 Kill Chain, order-of-volatility, chain-of-custody, and recovery scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cysa-session-09',
      title: 'Remediation SLAs, Risk Register Exceptions, OOB Comms & MTTD/MTTR Lab',
      sessionType: 'Governance, reporting & metrics lab',
      durationMinutes: 45,
      domainId: 'cysa-d4-reporting',
      purpose: 'Calculate MTTD/MTTA/MTTR/ALE, govern overdue patch exceptions, route GDPR/SEC breach notices, and frame Board reports.',
      itemIds: items.filter((it) => it.domainId === 'cysa-d4-reporting').slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Reporting & Metrics Workshop', durationMinutes: 18, action: 'Complete Workshop 4 computing SOC KPIs, ALE, and GDPR 72-hour escalation.' },
        { order: 2, id: 'drill', label: '20-item reporting & governance drill', durationMinutes: 27, action: 'Solve 20 SLA, EOL inhibitor, OOB communication, RCA, and KPI scenarios.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cysa-session-10',
      title: 'Full 85-Item Timed CompTIA CySA+ (CS0-003) Simulation (165 Minutes)',
      sessionType: 'Full exam-length pacing rehearsal',
      durationMinutes: 165,
      domainId: 'cysa-d1-secops',
      purpose: 'Rehearse official 85-question / 165-minute CS0-003 pacing (~1.9 min/item) weighted across Security Operations (33%), Vulnerability Management (30%), Incident Response (20%), and Reporting & Communication (17%).',
      itemIds: items.filter((_, i) => i % 3 === 0).slice(0, 85).map((it) => it.id),
      steps: [
        { order: 1, id: 'sim', label: '85-item mixed CS0-003 simulation block', durationMinutes: 145, action: 'Complete 85 scenario items across all 4 CS0-003 domains without external notes.' },
        { order: 2, id: 'debrief', label: 'Playbook & log/CVSS debrief', durationMinutes: 20, action: 'Map any missed items to Playbooks 1-6 and re-verify CVSS/UTC/KPI math.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = CYSA_DOMAINS.map((dom, idx) => ({
    id: `cysa-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: dom.id,
    title: `${dom.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 5]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Domain SOC/DFIR lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Domain flashcards + missed-indicator retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: Domain CySA+ workshop + 15-item scenario drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference formulas + timed pacing check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = CYSA_DOMAINS.map((dom, idx) => {
    const chId = chapters[idx].id;
    const chItemIds = items.filter((i) => (i.chapterIds || []).includes(chId)).map((i) => i.id);
    return {
      id: `cysa-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: dom.number,
      domainId: dom.id,
      chapterId: chId,
      title: `Domain ${dom.number} Consolidation: ${dom.shortLabel}`,
      purpose: `Consolidate "${dom.label}" (${dom.weight}%) across 5 lessons, 5 inline knowledge checks, and ${chItemIds.length} linked CS0-003 scenarios.`,
      itemIds: chItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'cysa-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: Core SOC Telemetry, Scanning Modes, NIST 800-61 Phases & Risk Governance',
      description: 'Master UTC/pre-NAT logging, credentialed vs passive scans, OWASP basics, RFC 3227 order of volatility, and SLA/Risk-Register governance.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cysa-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: Sigma/YARA/Suricata Rules, CVSS/EPSS/KEV Triage, Memory/MFT Forensics & OOB Comms',
      description: 'Connect LOLBin/Base64 decoding, ATT&CK/Diamond pivoting, SAST/SCA/DAST, SSRF/IMDSv2, Volatility/$MFT artifacts, and out-of-band breach escalation.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'cysa-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Multi-Source Intrusion Timelines, Dwell-Safe AD Recovery & Quantitative SOC KPIs',
      description: 'Solve 750+ analyst-level multi-step scenarios combining cross-timezone correlation, C2 jitter/precision math, Golden Ticket eviction, and MTTD/MTTA/MTTR/ALE analysis.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `cysa-form-${formIdx + 1}`,
      title: `CompTIA CySA+ (CS0-003) Cybersecurity Analyst Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced four-domain CS0-003 sampler (33% Security Operations, 30% Vulnerability Management, 20% Incident Response, 17% Reporting & Communication) for timed pacing practice only; does not predict official 100–900 CompTIA scaled scores (750 passing score).`,
      estimatedMinutes: 165,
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
  buildCysaWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};
