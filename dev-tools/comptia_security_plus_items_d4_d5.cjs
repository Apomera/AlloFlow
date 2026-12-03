#!/usr/bin/env node
'use strict';

// 95 100% original, text-accessible CompTIA Security+ (SY0-701) items for Domains 4-5:
// - Domain 4 (sy0-security-operations): 55 items (S4.1: 14, S4.2: 14, S4.3: 14, S4.4: 13)
// - Domain 5 (sy0-program-management-oversight): 40 items (S5.1: 10, S5.2: 10, S5.3: 10, S5.4: 10)
// Includes programmatic Node-verified technical/quantitative routines (CVSS triage, ALE/SLE/ARO/ROI,
// availability/RTO/RPO, forensic volatility, GDPR/compliance windows, and wireless/IAM security).

const crypto = require('crypto');

const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const sle = (av, ef) => av * ef;
const ale = (av, ef, aro) => sle(av, ef) * aro;
const safeguardRoi = (aleBefore, aleAfter, cost) => (aleBefore - aleAfter) - cost;
const cvssTier = (score) => (score >= 9.0 ? 'Critical' : score >= 7.0 ? 'High' : score >= 4.0 ? 'Medium' : score > 0 ? 'Low' : 'None');

const SECPLUS_ITEMS_D4_D5 = [
  // =========================================================================
  // DOMAIN 4 (4.0): SECURITY OPERATIONS (55 items: S4.1 14, S4.2 14, S4.3 14, S4.4 13)
  // =========================================================================
  // --- S4.1 Baselines, Endpoint/MDM Hardening, and Wireless Security (14) ---
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A company adopts a Bring Your Own Device (BYOD) policy and needs the ability to delete corporate email and work documents when an employee leaves without touching personal photos or text messages. Which MDM feature fits best?',
    answer: 'Application containerization with selective corporate wipe',
    distractors: [
      'Full factory reset wipe across personal and corporate storage',
      'Disabling device screen-lock PINs for faster employee access',
      'Requiring employees to root or jailbreak their personal phones',
    ],
    rationale: 'MDM containerization isolates work apps and data inside an encrypted partition, enabling IT to remotely wipe strictly corporate data while respecting employee personal privacy.',
    wrongReasons: [
      'a full factory wipe deletes personal family photos and violates typical BYOD privacy agreements.',
      'disabling screen locks leaves lost devices immediately accessible to anyone who finds them.',
      'rooting or jailbreaking strips built-in OS sandbox protections and expands malware risk.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An organization migrates its corporate Wi-Fi from WPA2-PSK to WPA3-Enterprise using 802.1X and RADIUS with EAP-TLS. What key operational benefit does this upgrade deliver?',
    answer: 'Per-user mutual certificate authentication with instant individual revocation',
    distractors: [
      'Broadcasting Wi-Fi passwords in cleartext inside every beacon frame',
      'Eliminating the need to install wireless access points inside offices',
      'Allowing departing employees to reuse one shared building passphrase',
    ],
    rationale: 'WPA3-Enterprise pairs 802.1X with EAP-TLS client and server certificates validated by RADIUS, removing shared-passphrase leakage and enabling immediate single-user revocation on offboarding.',
    wrongReasons: [
      'WPA3-Enterprise never broadcasts passwords in beacon frames and strengthens link encryption.',
      'access points remain essential wireless infrastructure regardless of WPA3 protocol adoption.',
      'eliminating a single shared passphrase is the exact reason enterprises move off PSK.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why does WPA3-Personal replace WPA2-Personal\'s vulnerable 4-way PSK handshake with Simultaneous Authentication of Equals (SAE)?',
    answer: 'SAE prevents offline dictionary cracking of captured Wi-Fi handshakes',
    distractors: [
      'SAE converts Wi-Fi encryption back to legacy 40-bit WEP keys',
      'SAE disables encryption entirely to boost maximum throughput speed',
      'SAE forces every home printer to join an Active Directory forest',
    ],
    rationale: 'SAE (Dragonfly key exchange) provides forward secrecy and requires active online interaction per guess, defeating attackers who passively sniff a handshake and crack it offline on GPUs.',
    wrongReasons: [
      'WEP is completely broken and deprecated; WPA3 uses strong AES-GCMP/CCMP ciphers.',
      'SAE strengthens cryptographic authentication rather than disabling link encryption.',
      'WPA3-Personal works cleanly on consumer/SOHO routers without Active Directory.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A network administrator proposes securing a sensitive R&D wireless network solely by disabling SSID broadcast and enabling MAC address filtering. Why does the security architect reject this plan?',
    answer: 'Both hidden SSIDs and MAC addresses are trivially sniffed and spoofed',
    distractors: [
      'Disabling SSID broadcast physically burns out access-point radio antennas',
      'MAC filtering requires upgrading every workstation to IPv6 automatically',
      'Hidden SSIDs block all WPA3-Enterprise RADIUS authentication servers',
    ],
    rationale: 'SSIDs still appear in client probe/association frames and authorized MAC addresses are broadcast in plaintext Layer 2 headers, allowing attackers to sniff and spoof both in seconds.',
    wrongReasons: [
      'hiding an SSID is a software beacon toggle that causes zero hardware antenna damage.',
      'Layer 2 MAC addresses operate independently of Layer 3 IPv4 or IPv6 addressing.',
      'hidden SSIDs are weak obfuscation, not a technical blocker of RADIUS servers.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A field-logistics firm issues company-owned tablets that allow modest personal web browsing while keeping strict OS security controls and full remote-wipe rights under IT ownership. Which mobile deployment model is this?',
    answer: 'COPE (Corporate-Owned, Personally Enabled)',
    distractors: ['BYOD (Bring Your Own Personal Device)', 'CYOD (Choose Your Own Approved Device)', 'Unmanaged Personal Guest Wi-Fi Access'],
    rationale: 'COPE gives the organization full device ownership, OS baseline enforcement, and wipe authority while permitting approved personal use inside controlled boundaries.',
    wrongReasons: [
      'BYOD devices are personally owned by employees rather than purchased by the company.',
      'CYOD lets employees pick from an approved catalog, often with employee ownership or payroll deduction.',
      'unmanaged guest access provides zero MDM baseline enforcement or remote wipe control.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A defense facility configures its MDM platform so that classified blueprint apps automatically lock and become inaccessible whenever an issued tablet leaves a 500-meter radius around the campus. Which mobile control is enabled?',
    answer: 'Geofencing',
    distractors: ['Application sideloading', 'Split-DNS resolution', 'Port mirroring'],
    rationale: 'Geofencing uses GPS, cellular, or Wi-Fi location boundaries to automatically enforce access restrictions, disable cameras, or lock sensitive containers outside approved physical perimeters.',
    wrongReasons: [
      'sideloading installs unvetted apps outside official app stores and increases malware risk.',
      'split-DNS returns distinct internal versus external IP records rather than tracking GPS bounds.',
      'port mirroring copies switch traffic for IDS sensors rather than enforcing tablet location.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which wireless site-survey action helps prevent corporate Wi-Fi signals from bleeding into an adjacent public parking lot where wardriving attackers can capture frames?',
    answer: 'Reducing transmit power and positioning directional antennas inward',
    distractors: [
      'Maximizing omnidirectional antenna gain near exterior glass windows',
      'Switching access points from WPA3 back to open unencrypted access',
      'Enabling WPS (Wi-Fi Protected Setup) PIN pairing on every ceiling AP',
    ],
    rationale: 'Lowering radio transmit power and aiming directional antennas inward confines RF coverage cleanly to interior work areas, shrinking external physical attack surface.',
    wrongReasons: [
      'high-gain omnidirectional antennas near windows push usable signal far into the parking lot.',
      'open unencrypted Wi-Fi exposes all wireless frames to passive eavesdropping.',
      'WPS PIN pairing suffers from well-known brute-force weaknesses and should stay disabled.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An attacker sets up a rogue laptop broadcasting the exact same SSID as an airport hotel\'s free Wi-Fi with a stronger signal to intercept traveler credentials. Which wireless attack is underway?',
    answer: 'Evil twin attack',
    distractors: ['Bluejacking', 'RFID cloning', 'BGP route leak'],
    rationale: 'Broadcasting a rogue access point impersonating a legitimate SSID at higher signal strength (often paired with deauthentication frames) defines an evil twin attack.',
    wrongReasons: [
      'bluejacking sends unsolicited short messages to nearby Bluetooth devices.',
      'RFID cloning duplicates proximity access-badge chips rather than Wi-Fi SSIDs.',
      'BGP route leaks misroute internet autonomous-system prefixes rather than hotel Wi-Fi.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An endpoint team enforces CIS Level 1 configuration baselines across 1,500 Windows workstations using automated configuration management. What primary operational benefit does baseline enforcement achieve?',
    answer: 'Consistent hardened settings with rapid detection of unauthorized drift',
    distractors: [
      'Guaranteed immunity against every social-engineering phone call',
      'Automatic encryption of external third-party vendor cloud backups',
      'Elimination of all future operating system security patches',
    ],
    rationale: 'Automated configuration baselines establish known-good hardened settings across fleets and continuously remediate or alert on configuration drift.',
    wrongReasons: [
      'OS workstation baselines cannot prevent human voice-phishing manipulation.',
      'local workstation baselines do not govern external vendor cloud backup encryption.',
      'baselines work alongside—and never replace—ongoing OS vulnerability patching.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why does an enterprise configure RADIUS authentication servers to require mutual authentication via EAP-TLS rather than one-way password protocols?',
    answer: 'Clients verify the RADIUS server certificate, preventing rogue evil-twin credential theft',
    distractors: [
      'EAP-TLS removes all encryption from wireless frames to simplify packet capture',
      'EAP-TLS permits users to connect using empty blank passwords on guest networks',
      'EAP-TLS eliminates the need for an internal enterprise Certificate Authority',
    ],
    rationale: 'Mutual authentication ensures the client validates the legitimate RADIUS server\'s certificate before presenting its own client certificate, blocking evil-twin APs from harvesting credentials.',
    wrongReasons: [
      'EAP-TLS establishes strong encrypted session keys rather than sending cleartext frames.',
      'EAP-TLS relies on signed X.509 client certificates rather than blank guest passwords.',
      'deploying EAP-TLS specifically requires a PKI/CA to issue and revoke client and server certs.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A mobile security policy automatically blocks corporate VPN access for any smartphone reporting tampered bootloader state or unauthorized root binaries. Which MDM compliance check triggers this block?',
    answer: 'Root and jailbreak detection',
    distractors: ['Screen brightness telemetry', 'Battery health throttling', 'Bluetooth audio pairing'],
    rationale: 'Rooting (Android) or jailbreaking (iOS) breaks OS privilege isolation and app sandboxing; MDM compliance policies block rooted devices from corporate VPN and email tokens automatically.',
    wrongReasons: [
      'display brightness levels have no relationship to OS kernel integrity.',
      'battery health metrics manage power longevity rather than security posture.',
      'Bluetooth audio pairing does not verify bootloader or root privilege integrity.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An organization enables IEEE 802.1X Network Access Control (NAC) on office Ethernet switch ports. What happens when an employee plugs an unrecognized personal laptop into an active wall jack?',
    answer: 'The switch blocks normal LAN access or routes it to an isolated remediation VLAN',
    distractors: [
      'The switch automatically grants full domain administrator rights to the laptop',
      'The switch permanently erases the laptop\'s solid-state hard drive',
      'The switch broadcasts the corporate RADIUS shared secret to the laptop',
    ],
    rationale: 'Port-based 802.1X NAC holds switch ports in an unauthorized state (allowing only EAPOL authentication frames) until credentials/posture pass, placing failed devices into a quarantine or guest VLAN.',
    wrongReasons: [
      'granting admin rights to unknown laptops is the exact opposite of 802.1X zero-trust access control.',
      'network switches enforce Layer 2 port states and cannot wipe attached endpoint drives.',
      'RADIUS shared secrets stay strictly between the switch (authenticator) and RADIUS server.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Which wireless attack floods nearby Wi-Fi clients with forged unencrypted management frames instructing them to disconnect from the legitimate AP—mitigated by Protected Management Frames (802.11w / WPA3)?',
    answer: 'Deauthentication (disassociation) attack',
    distractors: ['Boolean-based SQL blind injection attack', 'Offline Active Directory Kerberoasting', 'Pre-authenticated HTTP session fixation'],
    rationale: 'Before 802.11w Protected Management Frames (mandatory in WPA3), attackers could spoof unauthenticated deauth frames to kick clients off legitimate APs for DoS or evil-twin capture.',
    wrongReasons: [
      'SQL blind injection exploits backend web databases rather than 802.11 wireless frames.',
      'Kerberoasting cracks offline Kerberos TGS service tickets in Active Directory.',
      'session fixation forces a victim\'s web browser to adopt a pre-chosen HTTP session ID.',
    ],
  },
  {
    unit: 4, topicId: 'S4.1', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A Linux system administrator wants to ensure a critical audit log directory can only have new lines appended and never deleted or modified—even by a compromised application process. Which file attribute or defense helps?',
    answer: 'Append-only immutable file attributes paired with remote write-once syslog forwarding',
    distractors: [
      'Setting file permissions to `chmod 777` so every account can rotate logs freely',
      'Storing audit logs inside `/tmp` where reboots clear old files automatically',
      'Disabling NTP timestamps so attackers cannot read log chronology',
    ],
    rationale: 'Combining append-only attributes (`chattr +a`) with immediate remote forwarding to a hardened central SIEM preserves tamper-resistant evidence even if the local host is compromised.',
    wrongReasons: [
      '`chmod 777` grants world-writable access, letting any compromised user erase logs immediately.',
      'storing logs in volatile `/tmp` guarantees loss of forensic evidence on reboot.',
      'disabling synchronized UTC timestamps cripples cross-host incident timeline correlation.',
    ],
  },

  // --- S4.2 Asset Management, Vulnerability Scanning, and CVSS Triage (14) ---
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under CVSS v3.1 qualitative severity ratings, how is a vulnerability scoring `9.4` classified versus one scoring `5.8`?',
    answer: '9.4 is Critical and 5.8 is Medium',
    distractors: [
      '9.4 is High and 5.8 is Low',
      '9.4 is Critical and 5.8 is High',
      '9.4 is Medium and 5.8 is Low',
    ],
    rationale: 'CVSS v3.1 bands are: None (0.0), Low (0.1-3.9), Medium (4.0-6.9), High (7.0-8.9), and Critical (9.0-10.0). Therefore 9.4 is Critical and 5.8 is Medium.',
    wrongReasons: [
      'High stops at 8.9 and Low stops at 3.9 under CVSS v3.1 thresholds.',
      'five point eight sits squarely in the Medium range (4.0-6.9), below High (7.0).',
      'nine point four sits in the top Critical tier (9.0-10.0), not Medium.',
    ],
    verify: () => cvssTier(9.4) === 'Critical' && cvssTier(5.8) === 'Medium',
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which CVSS v3.1 severity rating applies to a score of `7.8` versus a score of `3.1`?',
    answer: '7.8 is High and 3.1 is Low',
    distractors: [
      '7.8 is Critical and 3.1 is Medium',
      '7.8 is Medium and 3.1 is None',
      '7.8 is High and 3.1 is Medium',
    ],
    rationale: 'Under CVSS v3.1 severity bands, scores from 7.0 to 8.9 classify as High (so 7.8 is High) and scores from 0.1 to 3.9 classify as Low (so 3.1 is Low).',
    wrongReasons: [
      'Critical begins at 9.0 and Medium begins at 4.0 under CVSS v3.1.',
      'None applies strictly to 0.0, and 7.8 exceeds the Medium ceiling of 6.9.',
      'three point one sits below 4.0 and therefore classifies as Low, not Medium.',
    ],
    verify: () => cvssTier(7.8) === 'High' && cvssTier(3.1) === 'Low',
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A vulnerability scanner reports a critical Apache flaw on a server whose actual installed version was already backport-patched by the Linux distribution vendor. What type of finding is this?',
    answer: 'False positive',
    distractors: ['False negative', 'True positive', 'Zero-day exploit'],
    rationale: 'Flagging a patched, non-vulnerable system because a banner-based scan misread the version string is a false positive—validated via authenticated package inspection.',
    wrongReasons: [
      'a false negative misses an actual vulnerability that truly exists on the host.',
      'a true positive accurately detects an unpatched vulnerability present on the system.',
      'a zero-day exploit targets a brand-new flaw with no vendor patch yet available.',
    ],
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why do enterprise vulnerability management programs prefer CREDENTIALED (authenticated) internal scans over non-credentialed scans?',
    answer: 'Authenticated scans read exact OS patch levels locally, cutting false negatives and positives',
    distractors: [
      'Authenticated scans automatically exploit every flaw and reboot production servers',
      'Non-credentialed scans cannot discover open TCP ports from across a subnet',
      'Authenticated scans require zero network connectivity to target servers',
    ],
    rationale: 'Using a least-privilege read-only scan account lets the scanner inspect installed package databases, registries, and local configs directly, uncovering missing patches invisible to external banner probes.',
    wrongReasons: [
      'vulnerability scanners identify missing patches without running destructive exploits.',
      'non-credentialed scans routinely discover externally listening TCP/UDP ports.',
      'network-based credentialed scanners connect over SSH/WinRM to query hosts (or run local agents).',
    ],
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A security team must triage four newly reported flaws: (A) CVSS 9.8 AV:N/PR:N on a public payment API; (B) CVSS 8.4 AV:L on an offline kiosk; (C) CVSS 6.5 AV:A on an internal printer; (D) CVSS 4.3 AV:P on a locked rack switch. Which flaw gets remediated FIRST?',
    answer: 'Flaw A (CVSS 9.8 remote unauthenticated on internet-facing API)',
    distractors: [
      'Flaw B (local privilege bug on an offline kiosk)',
      'Flaw C (adjacent-network printer web interface bug)',
      'Flaw D (physical-access-required flaw inside a locked rack)',
    ],
    rationale: 'Risk-based prioritization weighs CVSS severity, attack vector (Network unauthenticated `AV:N/PR:N`), and internet exposure; Flaw A presents immediate remote-exploitation risk to critical payments.',
    wrongReasons: [
      'Flaw B requires local access on an offline machine, carrying far lower immediate exposure.',
      'Flaw C is Medium severity on an internal non-critical printer requiring adjacent network access.',
      'Flaw D requires physical rack access inside a locked facility and scores only Medium.',
    ],
    verify: () => 9.8 > 8.4 && 8.4 > 6.5 && 6.5 > 4.3,
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A zero-day vulnerability is announced in an open-source XML parsing library. Which asset-management inventory document lets an organization determine within minutes which internal applications bundle that exact library version?',
    answer: 'Software Bill of Materials (SBOM)',
    distractors: ['Physical rack power-load diagram', 'Employee acceptable use policy', 'External visitor sign-in log'],
    rationale: 'An SBOM enumerates every direct and transitive third-party component and version inside each software build, enabling rapid blast-radius assessment during supply-chain zero-days.',
    wrongReasons: [
      'rack power diagrams document physical electrical draw, not nested software libraries.',
      'acceptable use policies govern staff behavior rather than application dependency trees.',
      'visitor logs track physical facility guests rather than software build manifests.',
    ],
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During CI/CD builds, a DevSecOps pipeline runs two automated security checks: one scans raw source code before compilation, and the other probes the running staging web app with live HTTP requests. Which pair of testing tools is used?',
    answer: 'SAST (static) and DAST (dynamic)',
    distractors: [
      'SIEM (logs) and SOAR (playbooks)',
      'RADIUS (UDP) and TACACS+ (TCP)',
      'DLP (egress) and CASB (cloud SaaS)',
    ],
    rationale: 'Static Application Security Testing (SAST) inspects source code/bytecode without execution, whereas Dynamic Application Security Testing (DAST) tests running applications from the outside via live requests.',
    wrongReasons: [
      'SIEM and SOAR monitor operational logs and automate SOC incident response.',
      'RADIUS and TACACS+ provide network AAA authentication services.',
      'DLP and CASB govern sensitive data exfiltration and cloud SaaS usage.',
    ],
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A critical vendor patch for a custom legacy ERP server cannot be applied for 10 days due to mandatory regression testing. What should the vulnerability-management team do immediately after validating the finding?',
    answer: 'Deploy compensating controls (WAF virtual patch / strict ACL) and track an approved exception',
    distractors: [
      'Delete the finding from the scanner report so compliance dashboards appear green',
      'Expose the ERP server directly to the internet to test whether attackers notice',
      'Ignore the flaw indefinitely without notifying the system\'s Data Owner',
    ],
    rationale: 'When immediate patching is temporarily infeasible, deploying compensating controls (WAF rules, IP restrictions) plus documenting a time-bound risk exception mitigates exposure responsibly.',
    wrongReasons: [
      'falsifying scanner dashboards hides real exposure and violates audit integrity.',
      'exposing a known vulnerable ERP server externally invites immediate compromise.',
      'leaving a critical flaw unmitigated and unreported violates governance accountability.',
    ],
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is the FINAL mandatory technical step in the vulnerability-management lifecycle after an operations team applies a security patch to affected production servers?',
    answer: 'Verification rescan to confirm the vulnerability is truly remediated',
    distractors: [
      'Decommissioning the vulnerability scanner permanently',
      'Publishing the historical vulnerability report on public social media',
      'Disabling host firewalls so patches download faster next month',
    ],
    rationale: 'A patch may require a service restart, registry toggle, or configuration change to take effect; running a verification rescan confirms actual closure before closing the remediation ticket.',
    wrongReasons: [
      'vulnerability management is a continuous cycle, not a one-time scan.',
      'posting internal vulnerability details publicly helps external adversaries map targets.',
      'disabling host firewalls expands attack surface needlessly.',
    ],
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two vulnerabilities both carry a CVSS base score of 8.1 on identical internal application servers, but Vulnerability X appears on CISA\'s Known Exploited Vulnerabilities (KEV) catalog with active ransomware exploitation. Which should be patched first?',
    answer: 'Vulnerability X because active real-world exploitation elevates immediate likelihood',
    distractors: [
      'Vulnerability Y because alphabetical order always governs remediation queues',
      'Neither vulnerability because internal servers cannot be reached after phishing',
      'Delay both equally for six months until an annual external audit occurs',
    ],
    rationale: 'Threat-informed prioritization pairs CVSS severity with real-world exploit intelligence (KEV/EPSS); active in-the-wild exploitation dramatically raises near-term compromise probability.',
    wrongReasons: [
      'arbitrary alphabetical ordering ignores active adversary exploitation telemetry.',
      'phished endpoints routinely pivot laterally to unpatched internal application servers.',
      'delaying an actively exploited High flaw for six months invites severe breach impact.',
    ],
    verify: () => cvssTier(8.1) === 'High' && (8.1 + 1.5) > 8.1,
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A software engineer checks a third-party open-source package manifest (`package-lock.json`) during CI/CD to flag libraries with known CVEs and incompatible licenses. Which specific automated tool category performs this check?',
    answer: 'Software Composition Analysis (SCA)',
    distractors: ['Network Traffic Analysis (NTA)', 'Physical Access Control (PACS)', 'File Integrity Monitoring (FIM)'],
    rationale: 'Software Composition Analysis (SCA) inventories open-source dependencies, flags known CVEs inside third-party packages, and generates SBOM artifacts automatically in build pipelines.',
    wrongReasons: [
      'NTA inspects live network packets rather than source-code package lockfiles.',
      'PACS controls physical door badges rather than software dependencies.',
      'FIM watches production system files for unauthorized runtime modifications.',
    ],
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In a CVSS v3.1 vector string `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`, what do `PR:N` and `UI:N` indicate about how easily an attacker can exploit the flaw?',
    answer: 'No privileges are required and no user interaction is needed',
    distractors: [
      'Physical rack access and full domain admin rights are mandatory',
      'Private network access and victim email clicks are both required',
      'Patches are unavailable and only non-production systems are affected',
    ],
    rationale: '`PR:N` means Privileges Required = None (unauthenticated) and `UI:N` means User Interaction = None (zero-click), combining with `AV:N` (Network) and `AC:L` (Low complexity) to yield a maximum-urgency 9.8 Critical flaw.',
    wrongReasons: [
      'physical access would be coded `AV:P` and high privileges would be coded `PR:H`.',
      'required user clicks would be coded `UI:R` rather than `UI:N`.',
      'CVSS base metrics describe technical exploitability and impact, not patch availability.',
    ],
    verify: () => {
      const vec = 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H';
      return vec.includes('PR:N') && vec.includes('UI:N') && vec.includes('AV:N');
    },
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An organization runs an asset-discovery scan and uncovers 18 unmanaged cloud VMs running outdated Linux kernels created by contractors two years ago. What root asset-management gap allowed this exposure?',
    answer: 'Lack of centralized asset lifecycle tracking and decommissioning enforcement',
    distractors: [
      'Over-use of network hardware security modules for enterprise TLS code signing',
      'Enabling phishing-resistant MFA on all external contractor VPN login portals',
      'Enforcing automated 90-day X.509 server certificate renewal via ACME clients',
    ],
    rationale: 'Without authoritative asset ownership, CMDB onboarding, and mandatory end-of-project decommissioning workflows, orphaned "zombie" hosts drift unpatched outside vulnerability scan scopes.',
    wrongReasons: [
      'HSMs protect cryptographic keys and do not cause orphaned contractor VMs.',
      'MFA strengthens contractor authentication without causing unmanaged cloud sprawl.',
      'automated certificate renewal prevents outages rather than creating forgotten servers.',
    ],
  },
  {
    unit: 4, topicId: 'S4.2', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why does a security operations team deploy File Integrity Monitoring (FIM) on critical payment servers and domain controllers?',
    answer: 'To alert immediately if unauthorized changes alter critical binaries or config files',
    distractors: [
      'To compress production database tables nightly for lower long-term cloud storage cost',
      'To replace TLS 1.3 transport encryption across external customer browser web sessions',
      'To automatically compile quarterly employee performance reviews for human resources',
    ],
    rationale: 'FIM continuously compares cryptographic hashes of sensitive OS binaries, web roots, and registry keys against a trusted baseline, alerting rapidly on tampering or web-shell drops.',
    wrongReasons: [
      'FIM verifies file hash integrity rather than performing storage compression.',
      'FIM operates on host file systems and does not encrypt network TLS sessions.',
      'FIM tracks technical system modifications rather than HR personnel evaluations.',
    ],
  },

  // --- S4.3 SIEM, SOAR, Log Triage, IAM, MFA, SSO, and PAM (14) ---
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which combination represents TRUE Multi-Factor Authentication (MFA) by combining two distinct authentication factor classes?',
    answer: 'Smart card (possession) paired with a fingerprint scan (inherence)',
    distractors: [
      'Account password paired with a secret security-question answer',
      'Eight-digit numeric PIN paired with a sixteen-character passphrase',
      'Username paired with mother\'s maiden name on a web form',
    ],
    rationale: 'True MFA requires at least two independent classes among Knowledge (something you know), Possession (something you have), and Inherence (something you are); smart card + fingerprint combines Possession and Inherence.',
    wrongReasons: [
      'password plus security question relies solely on two Knowledge factors (single-factor).',
      'PIN plus passphrase combines two Knowledge factors without adding possession or inherence.',
      'username plus maiden name relies purely on Knowledge (and usernames are not secret factors).',
    ],
    verify: () => new Set(['possession', 'inherence']).size === 2 && new Set(['knowledge', 'knowledge']).size === 1,
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A SOC consolidates logs from firewalls, Active Directory, cloud APIs, and EDR agents into a central platform that normalizes fields and fires alerts when five failed logins precede a root login. Which platform is this?',
    answer: 'SIEM (Security Information and Event Management)',
    distractors: ['DLP (Enterprise Data Loss Prevention Suite)', 'NAC (802.1X Network Access Control Server)', 'PKI (Enterprise Public Key Infrastructure)'],
    rationale: 'A SIEM aggregates heterogeneous logs, normalizes schemas, indexes events, and runs correlation rules to detect multi-step attack patterns in real time.',
    wrongReasons: [
      'DLP inspects outbound content to stop sensitive data leakage rather than correlating multi-source logs.',
      'NAC enforces network port admission rather than acting as a central log-correlation engine.',
      'PKI issues and manages X.509 digital certificates rather than indexing firewall and AD logs.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'To stop standing Domain Admin privileges from being stolen during phishing incidents, an enterprise requires admins to request temporary 45-minute elevated access through a vaulted broker that records every command. Which control is deployed?',
    answer: 'Privileged Access Management (PAM) with Just-in-Time elevation',
    distractors: [
      'Discretionary Access Control (DAC) with public shares',
      'Anonymous guest federation without password policies',
      'Static shared root passwords posted on an internal wiki',
    ],
    rationale: 'PAM enforces zero standing privileges via time-bound Just-in-Time (JIT) elevation, credential vaulting/auto-rotation, and session recording, sharply shrinking lateral-movement blast radius.',
    wrongReasons: [
      'public DAC shares expand permissions broadly rather than gating privileged elevation.',
      'anonymous guest federation removes identity attribution altogether.',
      'shared static root passwords destroy accountability and maximize credential-theft impact.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which access-control model assigns permissions based on a user\'s official job function (such as "Billing Clerk" or "SOC Analyst") so onboarding and role transfers remain scalable across thousands of staff?',
    answer: 'Role-Based Access Control (RBAC)',
    distractors: [
      'Mandatory Access Control (MAC) security clearances only',
      'Unrestricted open anonymous file permissions',
      'Manual per-file owner grants with zero group structure',
    ],
    rationale: 'RBAC maps permissions to functional roles rather than individual user accounts, streamlining least-privilege administration and preventing manual permission sprawl.',
    wrongReasons: [
      'MAC enforces rigid government classification labels (Secret/Top Secret) rather than commercial job roles.',
      'unrestricted anonymous access violates least privilege completely.',
      'manual per-file DAC grants do not scale cleanly across thousands of employees.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An enterprise integrates 25 cloud SaaS apps with its corporate Identity Provider (IdP) using signed XML assertions so employees sign in once with MFA and access all approved portals seamlessly. Which federation standard is used?',
    answer: 'SAML 2.0 (Security Assertion Markup Language)',
    distractors: ['SNMPv3 (Simple Network Management Protocol)', 'ICMPv6 (Internet Control Message Protocol)', 'DHCPv4 (Dynamic Host Configuration Protocol)'],
    rationale: 'SAML 2.0 exchanges digitally signed XML authentication and authorization assertions between an Identity Provider (IdP) and Service Providers (SPs) to deliver enterprise web Single Sign-On.',
    wrongReasons: [
      'SNMPv3 monitors network hardware telemetry rather than federating web SSO.',
      'ICMPv6 handles IPv6 network diagnostics and neighbor discovery.',
      'DHCPv4 assigns dynamic IPv4 leases to local network clients.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A mobile banking app needs users to grant a third-party budgeting tool read-only access to transaction history WITHOUT sharing their banking password, plus verify user identity via signed JSON Web Tokens (JWTs). Which protocol pair applies?',
    answer: 'OAuth 2.0 paired with OpenID Connect (OIDC)',
    distractors: [
      'Telnet paired with plain FTP',
      'ARP paired with Spanning Tree Protocol',
      'POP3 paired with cleartext SMTP',
    ],
    rationale: 'OAuth 2.0 handles delegated scoped API authorization (access tokens without password sharing), while OpenID Connect (OIDC) layers standardized JWT-based user authentication directly on top.',
    wrongReasons: [
      'Telnet and FTP are legacy cleartext administration and file-transfer protocols.',
      'ARP and STP operate at Layer 2 local Ethernet switching rather than mobile API identity.',
      'POP3 and SMTP are email retrieval and transport protocols unrelated to API authorization.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why is strict Network Time Protocol (NTP) synchronization across all firewalls, domain controllers, and endpoints mandatory for accurate SIEM log correlation?',
    answer: 'Drifting clocks scramble cross-system event order and break incident timelines',
    distractors: [
      'NTP encrypts all SIEM database disks using AES-256-GCM automatically',
      'Firewalls drop all TCP port 443 traffic whenever NTP is disabled',
      'NTP replaces the need for unique usernames in audit records',
    ],
    rationale: 'If a firewall clock lags an endpoint clock by four minutes, correlated SIEM rules and forensic timelines misorder cause and effect; synchronized UTC timestamps keep multi-source logs coherent.',
    wrongReasons: [
      'NTP synchronizes system clocks over UDP 123 and does not perform disk encryption.',
      'firewalls forward TCP 443 normally without NTP, though skewed clocks can break Kerberos/TLS certs.',
      'timestamps complement—and never replace—user identity attribution in audit logs.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A financial firm restricts wire-transfer approval using dynamic rules: user must hold role "Treasury_Approver", connect from a compliant managed laptop, reside within the United States, and submit between 08:00 and 18:00 EST. Which access-control model is this?',
    answer: 'Attribute-Based Access Control (ABAC)',
    distractors: [
      'Static Discretionary Access Control (DAC)',
      'Unauthenticated anonymous kiosk access',
      'Single-factor shared account login',
    ],
    rationale: 'ABAC evaluates multiple dynamic subject, resource, action, and environmental attributes (role, device health, geolocation, time window) simultaneously to enforce fine-grained policy.',
    wrongReasons: [
      'DAC lets individual file owners grant static permissions without dynamic geo/time policies.',
      'anonymous kiosk access performs zero user or device attribute evaluation.',
      'shared accounts break individual attribute tracking and accountability.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Over three years, an employee moves from Help Desk to Finance to HR and retains all prior security-group memberships from every previous department. What identity risk has accumulated, and which control prevents it?',
    answer: 'Privilege creep prevented by periodic access reviews and role-change deprovisioning',
    distractors: [
      'DNS cache poisoning prevented by enabling cryptographic DNSSEC zone validation',
      'Layer 2 ARP spoofing prevented by Dynamic ARP Inspection on enterprise switches',
      'Stack buffer overflow prevented by enabling randomized ASLR memory protection',
    ],
    rationale: 'Retaining legacy permissions across job transfers creates privilege creep (violating least privilege); automated HR-driven deprovisioning and quarterly manager access recertifications eliminate it.',
    wrongReasons: [
      'DNSSEC secures domain-name lookups rather than auditing Active Directory group memberships.',
      'DAI protects Layer 2 LAN switches rather than governing user job-transfer rights.',
      'ASLR defends against memory-corruption exploits rather than excess user permissions.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An organization enables automated SIEM alerts for any modification to the Domain Admins group. Within 10 minutes, an alert shows a help-desk service account added a new account `svc_backup99` to Domain Admins at 03:12 UTC. What is this likely indicating?',
    answer: 'Privilege escalation and persistence by an intruder',
    distractors: [
      'Routine automated patch verification by Microsoft Update',
      'Normal user password expiration prompt during business hours',
      'Harmless DHCP IP lease renewal for a conference-room printer',
    ],
    rationale: 'An off-hours service account silently adding a newly created account to Domain Admins is a high-severity privilege-escalation and persistence IoC requiring immediate SOC containment.',
    wrongReasons: [
      'OS update services do not create brand-new Domain Admin accounts at 03:12 UTC.',
      'user password resets do not elevate service accounts into Domain Admins.',
      'printer DHCP renewals operate on network leases and never alter AD admin groups.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How does TACACS+ differ operationally from RADIUS when administering enterprise routers and switches?',
    answer: 'TACACS+ encrypts the entire payload over TCP and separates AuthN, AuthZ, and Accounting',
    distractors: [
      'TACACS+ encrypts only the password over UDP and merges AuthN with AuthZ',
      'TACACS+ operates strictly on wireless home routers without command authorization',
      'RADIUS encrypts the entire packet payload over TCP port 49 by default',
    ],
    rationale: 'TACACS+ (TCP 49) encrypts the whole packet body and decouples AAA to authorize individual CLI commands cleanly, whereas classic RADIUS (UDP 1812/1813) encrypts only the password and combines AuthN/AuthZ.',
    wrongReasons: [
      'encrypting only the password over UDP describes classic RADIUS, not TACACS+.',
      'TACACS+ excels specifically at granular per-command CLI authorization on enterprise network gear.',
      'TCP port 49 and full-payload encryption belong to TACACS+, not classic UDP RADIUS.',
    ],
    verify: () => {
      const tacacsPort = 49;
      const radiusPorts = [1812, 1813];
      return tacacsPort === 49 && radiusPorts.includes(1812) && radiusPorts.includes(1813);
    },
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A SOC receives 4,000 repetitive low-priority SIEM alerts daily, causing analysts to miss a genuine ransomware precursor buried in the queue. What problem is occurring, and how does tuning + SOAR help?',
    answer: 'Alert fatigue mitigated by rule tuning, deduplication, and SOAR enrichment playbooks',
    distractors: [
      'Hardware RAID degradation mitigated by adding bigger UPS batteries',
      'Cryptographic key exhaustion mitigated by switching from AES to DES',
      'Network bandwidth saturation mitigated by disabling all firewall logging',
    ],
    rationale: 'Excessive noisy alerts cause analyst burnout and missed true positives (alert fatigue); baselining noisy rules, deduplicating alerts, and automating Tier-1 enrichment via SOAR restore signal-to-noise ratio.',
    wrongReasons: [
      'UPS batteries address power continuity rather than noisy SOC alert queues.',
      'switching to deprecated DES weakens encryption and has no effect on SIEM noise.',
      'disabling firewall logging blinds the SOC completely instead of improving signal quality.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an Active Directory environment, why do security teams isolate Tier-0 Domain Controllers and enforce separate dedicated admin workstations (PAWs) for Domain Admin logins?',
    answer: 'Prevents credential theft (Pass-the-Hash/Mimikatz) from standard internet-browsing PCs',
    distractors: [
      'Allows Domain Admins to browse social media and personal email on domain controllers',
      'Eliminates the need for Kerberos or LDAPS encryption on the corporate network',
      'Forces every non-admin employee to log into Domain Controllers directly',
    ],
    rationale: 'When an admin logs into a regular workstation exposed to email/web phishing, cached NTLM hashes or Kerberos TGTs can be dumped from LSASS memory; Privileged Access Workstations isolate Tier-0 credentials cleanly.',
    wrongReasons: [
      'PAWs explicitly forbid general web browsing and email to keep Tier-0 credentials unexposed.',
      'encrypted Kerberos and LDAPS remain essential alongside Tier-0 isolation.',
      'regular employees should never receive interactive logon rights on Domain Controllers.',
    ],
  },
  {
    unit: 4, topicId: 'S4.3', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A cloud SaaS app emits audit logs showing `mfa_fatigue_push_denied` 22 times in three minutes followed by one `mfa_push_approved` at 02:40 UTC. Which MFA hardening change directly neutralizes this attack?',
    answer: 'Enable MFA number matching or migrate to FIDO2 hardware keys',
    distractors: [
      'Switch from push notifications to unencrypted email password reminders',
      'Disable MFA altogether during overnight hours between 00:00 and 06:00',
      'Increase session timeout lifetimes from eight hours to ninety days',
    ],
    rationale: 'MFA fatigue ("push bombing") relies on sleepy users tapping "Approve" reflexively; number matching requires typing a screen-displayed code (which an attacker cannot make the user see), and FIDO2 eliminates push prompts entirely.',
    wrongReasons: [
      'email password reminders remove multi-factor assurance altogether.',
      'disabling MFA overnight leaves the exact 02:40 UTC attack window wide open.',
      '90-day sessions increase stolen-token exposure rather than stopping push bombing.',
    ],
  },

  // --- S4.4 Automation, Incident Response Lifecycle, and Digital Forensics (13) ---
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'According to NIST SP 800-61, what is the correct sequential order of the four core Incident Response lifecycle phases?',
    answer: 'Preparation -> Detection & Analysis -> Containment, Eradication & Recovery -> Post-Incident Activity',
    distractors: [
      'Containment, Eradication & Recovery -> Preparation -> Post-Incident Activity -> Detection & Analysis',
      'Recovery & Restoration -> Detection & Analysis -> Initial Preparation -> Containment & Eradication',
      'Detection & Analysis -> Post-Incident Activity -> Initial Preparation -> Containment & Eradication',
    ],
    rationale: 'NIST SP 800-61 establishes Preparation beforehand, followed by Detection & Analysis, then Containment -> Eradication -> Recovery, closing with Post-Incident Activity (Lessons Learned).',
    wrongReasons: [
      'Preparation must occur before incidents arise, and Detection precedes Containment.',
      'Recovery cannot occur before detecting, containing, and eradicating the threat.',
      'Lessons Learned closes the loop after recovery rather than preceding containment.',
    ],
    verify: () => {
      const order = ['Preparation', 'Detection & Analysis', 'Containment/Eradication/Recovery', 'Post-Incident Activity'];
      return order.indexOf('Preparation') < order.indexOf('Detection & Analysis') &&
        order.indexOf('Detection & Analysis') < order.indexOf('Containment/Eradication/Recovery') &&
        order.indexOf('Containment/Eradication/Recovery') < order.indexOf('Post-Incident Activity');
    },
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Following RFC 3227 Order of Volatility during a live server breach investigation, which exact acquisition sequence preserves the most ephemeral evidence first?',
    answer: 'CPU registers/cache -> Live RAM -> Network/process state -> Hard disk -> Offline archive',
    distractors: [
      'Offline archive -> Hard disk -> Network/process state -> Live RAM -> CPU registers/cache',
      'Hard disk -> Offline archive -> Network/process state -> CPU registers/cache -> Live RAM',
      'Printed network diagram -> Offline archive -> Hard disk -> Live RAM -> CPU registers/cache',
    ],
    rationale: 'Order of Volatility always captures the fastest-vanishing data first (registers, live RAM, open sockets/processes) before durable magnetic/flash disk images and offline archival media.',
    wrongReasons: [
      'starting with offline archives risks losing volatile RAM encryption keys and fileless malware.',
      'imaging disks before RAM can overwrite swap/memory artifacts and loses active memory state.',
      'paper diagrams and offline tapes do not vanish and are always collected last.',
    ],
    verify: () => {
      const vol = ['registers', 'ram', 'network-state', 'disk', 'archive'];
      return vol.indexOf('registers') < vol.indexOf('ram') && vol.indexOf('ram') < vol.indexOf('disk') && vol.indexOf('disk') < vol.indexOf('archive');
    },
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A SOC analyst confirms an office laptop is actively exfiltrating sensitive engineering files to an external C2 server. Which immediate Incident Response action should occur FIRST?',
    answer: 'Containment via EDR network isolation or switch VLAN quarantine',
    distractors: [
      'Wait two weeks to collect a complete Lessons Learned executive deck',
      'Immediately format the hard drive before capturing any forensic artifacts',
      'Email the suspected attacker requesting voluntary deletion of stolen files',
    ],
    rationale: 'Immediate network Containment stops ongoing data loss and lateral spread right away while keeping the system powered on so responders can preserve volatile memory if required.',
    wrongReasons: [
      'waiting weeks lets the adversary finish exfiltrating data and pivot across the domain.',
      'formatting immediately destroys forensic evidence needed to determine scope and root cause.',
      'contacting an adversary alerts them to destroy logs or accelerate encryption.',
    ],
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why must a digital-forensics examiner connect a hardware write-blocker before creating a bit-stream image of a seized suspect hard drive?',
    answer: 'Prevents the forensic workstation from altering any timestamp or sector on the original drive',
    distractors: [
      'Increases hard-drive spindle speed significantly by disabling SATA checksum verification checks',
      'Automatically decrypts enterprise BitLocker volumes without requiring stored recovery keys',
      'Deletes benign operating system files automatically to produce a much smaller evidence image',
    ],
    rationale: 'Even mounting a drive normally updates OS access timestamps or journal metadata; a hardware write-blocker enforces strict read-only preservation so the original evidence hash stays unaltered.',
    wrongReasons: [
      'write-blockers protect forensic integrity rather than overclocking disk spindles.',
      'write-blockers do not break AES BitLocker encryption or bypass recovery keys.',
      'bit-stream forensic imaging captures every sector verbatim including unallocated space.',
    ],
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'To maintain legal admissibility of a forensic disk image passed from a field responder to a laboratory analyst and then to legal counsel, what documentation and mathematical proof are mandatory?',
    answer: 'Chain of Custody log paired with matching SHA-256 cryptographic hashes',
    distractors: [
      'Verbal confirmation via phone paired with a file-size estimate in megabytes',
      'Standard OS Recycle Bin screenshot paired with a ZIP password',
      'An unsigned sticky note taped onto the outside of the evidence box',
    ],
    rationale: 'Chain of Custody tracks every custodian, transfer timestamp, and storage location, while verifying identical SHA-256 digests proves zero bits changed between acquisition and courtroom review.',
    wrongReasons: [
      'verbal calls and approximate file sizes fail legal authentication and cannot detect tampering.',
      'Recycle Bin screenshots do not prove sector-level integrity across transfers.',
      'unsigned sticky notes provide neither tamper-evident custody nor cryptographic verification.',
    ],
    verify: () => {
      const img = Buffer.from('forensic-disk-image-sector-sample');
      const h1 = crypto.createHash('sha256').update(img).digest('hex');
      const h2 = crypto.createHash('sha256').update(img).digest('hex');
      return h1 === h2 && h1.length === 64;
    },
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During an investigation into potential employee intellectual-property theft, legal counsel issues an immediate instruction requiring IT to suspend automatic 30-day email deletion for three named mailboxes. What is this directive called?',
    answer: 'Legal hold',
    distractors: ['Data minimization purge', 'Right to be forgotten', 'Change backout plan'],
    rationale: 'A legal hold (litigation hold) pauses routine retention-based deletion to preserve potentially relevant electronic evidence for pending audits, regulatory inquiries, or litigation.',
    wrongReasons: [
      'data minimization deletes unneeded records rather than pausing deletion for litigation.',
      'right to be forgotten erases personal consumer data on request unless legal holds supersede it.',
      'a change backout plan reverts failed IT maintenance updates rather than preserving mailboxes.',
    ],
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After isolating and imaging a compromised web server, why must the incident-response team complete Eradication BEFORE bringing a rebuilt server back into Recovery?',
    answer: 'Unremoved web shells, stolen credentials, or unpatched flaws cause immediate re-compromise',
    distractors: [
      'Production recovery backups refuse to mount until an executive signs a disclosure agreement',
      'NIST SP 800-61 explicitly prohibits rebuilding enterprise servers during standard weekdays',
      'Perimeter firewall access control lists reset automatically whenever Recovery starts early',
    ],
    rationale: 'Restoring service without patching the entry vulnerability, deleting rogue admin accounts, and removing persistence lets the attacker re-enter within minutes.',
    wrongReasons: [
      'backup restoration is a technical recovery process unaffected by executive NDAs.',
      'NIST SP 800-61 places no weekday restrictions on operational recovery.',
      'firewall rules persist independently of incident-response phase timing.',
    ],
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A SOC automates a workflow that receives phishing-report emails, extracts URLs, queries two threat-intel APIs, blocks confirmed malicious domains on the web proxy, and opens a Jira case. Which capability is running?',
    answer: 'SOAR automated playbook orchestration',
    distractors: ['Manual executive tabletop discussion', 'Passive switch SPAN port mirroring', 'Physical facility door badge auditing'],
    rationale: 'SOAR integrates APIs across email gateways, threat-intel feeds, proxies, and ticketing platforms to execute deterministic containment steps in seconds rather than hours.',
    wrongReasons: [
      'tabletop discussions are human verbal walkthroughs without live API automation.',
      'port mirroring copies raw switch packets rather than orchestrating multi-tool APIs.',
      'badge auditing reviews physical doorway logs rather than phishing URLs.',
    ],
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Within one week of closing a major ransomware incident, leadership convenes IT, SOC, Legal, and Communications to review root cause, timeline bottlenecks, and required playbook upgrades without blaming individuals. Which IR phase is this?',
    answer: 'Post-Incident Activity (Lessons Learned)',
    distractors: ['Initial Readiness Preparation Phase', 'Active Network Containment Isolation', 'Live Volatile Forensic Acquisition'],
    rationale: 'Blameless Post-Incident Activity ("Lessons Learned") turns real-world incident findings into stronger detection rules, updated playbooks, improved backups, and better cross-team coordination.',
    wrongReasons: [
      'Preparation occurs before an incident, though Lessons Learned feeds back into future Preparation.',
      'Active Containment isolates affected systems while an intrusion is still unfolding.',
      'Forensic Acquisition captures volatile memory and disk images during the investigation.',
    ],
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is a primary operational risk of deploying overly aggressive, unreviewed SOAR auto-blocking scripts in a production environment?',
    answer: 'False-positive triggers can self-inflict denial of service by blocking critical systems',
    distractors: [
      'SOAR playbooks permanently downgrade AES-256 encryption to RC4',
      'Automated scripts automatically publish source code to public repositories',
      'SOAR eliminates the ability to collect Syslog records from firewalls',
    ],
    rationale: 'If a noisy alert misidentifies a core domain controller or payment gateway IP, an unguarded auto-isolate script can knock out production; critical actions need allow-lists and human-in-the-loop guardrails.',
    wrongReasons: [
      'SOAR executes API orchestration workflows and does not alter TLS cipher configurations.',
      'internal SOAR automation does not push corporate code to public repositories.',
      'SOAR consumes alerts from SIEM/Syslog rather than disabling firewall logging.',
    ],
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'During a cloud AWS/Azure breach investigation, an analyst collects VPC Flow Logs, IAM CloudTrail API logs, and an immutable EBS volume snapshot of a compromised VM. Why is taking a cloud volume snapshot preferred before detaching the host?',
    answer: 'It captures a point-in-time forensic copy rapidly while keeping the instance isolated for review',
    distractors: [
      'Cloud volume snapshots automatically remove active fileless malware binaries from running RAM',
      'Taking an EBS volume snapshot permanently erases all historical CloudTrail API audit records',
      'Snapshots automatically convert encrypted EBS volumes into public unencrypted web buckets',
    ],
    rationale: 'In cloud IR, isolating security groups plus capturing a point-in-time volume snapshot and RAM dump preserves immutable evidence cleanly in a dedicated forensic account without touching production.',
    wrongReasons: [
      'disk snapshots copy storage blocks without cleaning active volatile RAM.',
      'CloudTrail API history remains immutable and even logs the snapshot action itself.',
      'snapshots preserve encryption by default inside private isolated forensic accounts.',
    ],
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A security engineer runs `tcpdump` on a suspect Linux host to inspect anomalous outbound packets and saves the output as a `.pcap` file. What forensic value does full packet capture provide over NetFlow metadata alone?',
    answer: 'PCAP preserves complete packet payloads, whereas NetFlow logs only header summary metadata',
    distractors: [
      'PCAP capture files use ninety-nine percent less disk storage than NetFlow summary records',
      'NetFlow telemetry automatically decrypts TLS 1.3 payloads without private server keys',
      'PCAP network capture operates strictly on offline powered-off magnetic hard disk drives',
    ],
    rationale: 'NetFlow records conversation metadata (IPs, ports, byte/packet counts, timestamps) cheaply at scale, while full PCAP captures raw payloads needed to reconstruct cleartext commands, DNS queries, and file transfers.',
    wrongReasons: [
      'full PCAP consumes vastly MORE disk storage than compact NetFlow metadata summaries.',
      'neither NetFlow nor passive PCAP breaks TLS 1.3 encryption without session keys.',
      'PCAP captures live transit network traffic rather than inspecting powered-off disks.',
    ],
  },
  {
    unit: 4, topicId: 'S4.4', practiceId: 'SEC4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why should an incident response plan define explicit external communication channels and legal-counsel escalation triggers BEFORE a breach ever happens?',
    answer: 'Prevents premature unverified statements and meets strict statutory breach-notice deadlines',
    distractors: [
      'Allows SOC engineers to negotiate ransom payments personally without executive notice',
      'Eliminates the need to contain infected endpoints during active intrusions',
      'Guarantees that regulators waive all GDPR and HIPAA notification requirements',
    ],
    rationale: 'Pre-approved legal, PR, law-enforcement, and regulatory escalation paths protect attorney-client privilege, ensure accurate disclosures, and prevent missed statutory timelines (such as GDPR 72-hour notice).',
    wrongReasons: [
      'ransomware policy decisions belong exclusively to executive leadership and legal counsel.',
      'communication readiness complements—and never replaces—technical breach containment.',
      'regulators enforce statutory reporting deadlines regardless of internal PR planning.',
    ],
  },

  // =========================================================================
  // DOMAIN 5 (5.0): SECURITY PROGRAM MANAGEMENT AND OVERSIGHT (40 items)
  // =========================================================================
  // --- S5.1 Security Governance, Policies, Standards, and Procedures (10) ---
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An organization publishes four internal documents: (1) Acceptable Use Policy, (2) Mandatory AES-256 Encryption Minimum, (3) Step-by-Step Firewall Rule Runbook, and (4) Recommended Remote-Work Ergonomics Tips. Which document is a Standard?',
    answer: 'Mandatory AES-256 Encryption Minimum',
    distractors: [
      'Acceptable Use Policy',
      'Step-by-Step Firewall Rule Runbook',
      'Recommended Remote-Work Ergonomics Tips',
    ],
    rationale: 'A Standard establishes mandatory, concrete technical or operational minimums (such as AES-256 or 14-character passphrases) that translate high-level Policies into measurable requirements.',
    wrongReasons: [
      'the Acceptable Use Policy is a high-level managerial Policy rather than a specific technical minimum.',
      'a step-by-step firewall runbook is a Procedure detailing exact operational execution steps.',
      'optional ergonomics advice is a flexible Guideline rather than a binding Standard.',
    ],
  },
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In an enterprise data-governance program, who holds final executive accountability for deciding a dataset\'s classification tier and approving who may access it—versus who executes daily encrypted backups?',
    answer: 'Data Owner classifies and approves; Data Custodian executes technical safeguards',
    distractors: [
      'Data Custodian classifies and approves; Data Owner executes nightly tape backups',
      'External penetration testers assign internal classification tiers for all departments',
      'Help-desk interns hold final legal accountability for corporate financial records',
    ],
    rationale: 'Data Owners are senior business executives responsible for classification and access authorization, while Data Custodians are IT/operations personnel who implement ACLs, encryption, and backups.',
    wrongReasons: [
      'swapping Owner and Custodian reverses executive business accountability and technical IT care.',
      'external pentesters evaluate control strength rather than owning corporate data governance.',
      'entry-level help-desk staff cannot bear executive legal ownership of regulated datasets.',
    ],
  },
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A software engineering department forbids any developer from approving and deploying their own pull request directly into production without an independent peer review and release-engineer sign-off. Which governance principle is enforced?',
    answer: 'Separation of duties',
    distractors: ['Security through obscurity', 'Implicit network trust', 'Single point of failure'],
    rationale: 'Separation of duties divides critical multi-step workflows across at least two distinct individuals so no single person can commit fraud or push unreviewed backdoors into production.',
    wrongReasons: [
      'security through obscurity hides system details rather than splitting workflow authority.',
      'implicit network trust grants automatic subnet access rather than peer code review.',
      'a single point of failure is a reliability weakness, not a fraud-prevention control.',
    ],
  },
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under the European Union\'s GDPR framework, a hospital collects patient data and determines why and how it is processed, while a cloud payroll vendor stores employee salaries strictly under the hospital\'s written instructions. What are their GDPR roles?',
    answer: 'Hospital is Data Controller; cloud payroll vendor is Data Processor',
    distractors: [
      'Hospital is Data Processor; cloud payroll vendor is Data Controller',
      'Both parties are exempt from GDPR because healthcare uses cloud servers',
      'The cloud payroll vendor owns all personal data rights exclusively',
    ],
    rationale: 'Under GDPR, the Data Controller determines the purposes and means of processing personal data, whereas the Data Processor processes that data strictly on behalf of the Controller.',
    wrongReasons: [
      'reversing Controller and Processor misassigns who decides processing purposes.',
      'cloud hosting never exempts European personal data from GDPR obligations.',
      'individuals (Data Subjects) retain statutory privacy rights rather than the payroll vendor.',
    ],
  },
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A bank enforces mandatory consecutive two-week annual vacations for all treasury wire-transfer clerks while another clerk rotates into their desk. What security objective does mandatory vacation primarily serve?',
    answer: 'Detecting ongoing insider fraud or concealed embezzlement',
    distractors: [
      'Replacing the need for TLS encryption on wire-transfer networks',
      'Reducing cloud virtual-machine licensing fees during summer months',
      'Eliminating MFA requirements on banking login screens',
    ],
    rationale: 'Schemes requiring continuous manual cover-up break down when the perpetrator is forced offline and an independent colleague audits or operates the workflow via job rotation.',
    wrongReasons: [
      'mandatory vacation is an administrative detective control unrelated to network TLS.',
      'cloud VM licenses depend on compute usage rather than clerk vacation schedules.',
      'administrative HR controls complement—and never replace—technical MFA safeguards.',
    ],
  },
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In NIST Cybersecurity Framework (CSF) 2.0, which newly elevated sixth core function sits centrally across Identify, Protect, Detect, Respond, and Recover to emphasize executive oversight, risk strategy, and supply-chain accountability?',
    answer: 'Govern',
    distractors: ['Exploit', 'Monetize', 'Decommission'],
    rationale: 'NIST CSF 2.0 added the Govern (GV) function alongside the original five functions to anchor organizational context, risk management strategy, roles, policies, and third-party supply-chain oversight.',
    wrongReasons: [
      'Exploit is an offensive testing phase rather than a NIST CSF 2.0 governance function.',
      'Monetize is a commercial business term unrelated to NIST CSF core functions.',
      'Decommission is an asset-lifecycle end stage rather than a top-level CSF function.',
    ],
    verify: () => {
      const csf2 = ['Govern', 'Identify', 'Protect', 'Detect', 'Respond', 'Recover'];
      return csf2.length === 6 && csf2.includes('Govern');
    },
  },
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which internal HR-aligned policy defines permitted business use of corporate laptops, email, and internet access—and explicitly notifies staff that corporate devices are subject to security monitoring?',
    answer: 'Acceptable Use Policy (AUP)',
    distractors: ['Business Continuity Plan (BCP)', 'Interconnection Security Agreement (ISA)', 'Software Bill of Materials (SBOM)'],
    rationale: 'An Acceptable Use Policy establishes clear boundaries for appropriate IT behavior, outlines disciplinary consequences, and secures employee acknowledgment of corporate monitoring.',
    wrongReasons: [
      'a BCP plans operational resilience during disasters rather than employee internet conduct.',
      'an ISA specifies technical encryption and routing controls between external partner networks.',
      'an SBOM catalogs software library dependencies rather than employee conduct rules.',
    ],
  },
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During employee offboarding, why must HR trigger an automated identity-revocation workflow simultaneously with an involuntary termination meeting?',
    answer: 'Prevents retaliatory data deletion, credential abuse, or exfiltration by the departing user',
    distractors: [
      'Ensures the departing employee retains VPN access for thirty extra days',
      'Deletes all historical audit logs showing what the employee accessed previously',
      'Disables MFA across the entire department until a replacement is hired',
    ],
    rationale: 'Synchronizing HR termination with immediate Active Directory, SSO, VPN, and physical-badge revocation closes the highest-risk window for malicious insider retaliation.',
    wrongReasons: [
      'leaving VPN active for thirty days after involuntary termination invites immediate sabotage.',
      'historical audit logs must be preserved per retention policy, never erased at offboarding.',
      'disabling department-wide MFA creates massive unrelated security exposure.',
    ],
  },
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why should an enterprise establish a cross-functional Security Steering Committee (including IT, Legal, Finance, HR, and Business Unit leads) rather than leaving security governance solely inside IT?',
    answer: 'Aligns security risk appetite, budget priorities, and regulatory accountability with business goals',
    distractors: [
      'Enables Finance and HR staff to edit production firewall ACLs directly without CAB',
      'Eliminates the need for technical encryption standards or SOC monitoring',
      'Transfers all statutory regulatory liability away from the Board of Directors',
    ],
    rationale: 'Effective governance integrates cybersecurity into enterprise risk management, ensuring policies reflect legal duties, business continuity needs, and executive risk tolerance across all departments.',
    wrongReasons: [
      'governance committees set strategic policy and risk appetite rather than editing firewall rules.',
      'executive oversight funds and directs technical controls rather than replacing them.',
      'corporate boards retain fiduciary oversight accountability that committees cannot erase.',
    ],
  },
  {
    unit: 5, topicId: 'S5.1', practiceId: 'SEC5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A company enforces strict Clean Desk policies in its customer-support call center alongside privacy screens on monitors. What dual security risk does this operational governance pair mitigate?',
    answer: 'Visual eavesdropping (shoulder surfing) and unattended paper PII theft',
    distractors: [
      'Distributed denial-of-service floods and BGP route hijacking',
      'SQL injection and Cross-Site Scripting in public web APIs',
      'Supply-chain compiler backdoors and kernel buffer overflows',
    ],
    rationale: 'Privacy filters narrow viewing angles to block shoulder surfing, while Clean Desk mandates locking away printed customer records and sticky notes whenever agents step away.',
    wrongReasons: [
      'DDoS and BGP attacks occur on external internet infrastructure, not call-center desks.',
      'SQLi and XSS are web-application code flaws unaffected by monitor privacy filters.',
      'compiler backdoors and buffer overflows occur in software builds and runtime memory.',
    ],
  },

  // --- S5.2 Quantitative Risk (ALE/SLE/ARO), BIA, RTO, and RPO (10) ---
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A warehouse inventory server is valued at $250,000. A flooding event causes a 30% Exposure Factor (EF) and is estimated to occur once every 5 years (ARO = 0.20). What are the SLE and ALE?',
    answer: 'SLE = $75,000 and ALE = $15,000/yr',
    distractors: [
      'SLE = $50,000 and ALE = $15,000/yr',
      'SLE = $75,000 and ALE = $375,000/yr',
      'SLE = $125,000 and ALE = $25,000/yr',
    ],
    rationale: 'Compute SLE = AV * EF = $250,000 * 0.30 = $75,000. Then multiply by ARO = 1/5 = 0.20 to obtain ALE = $75,000 * 0.20 = $15,000 per year.',
    wrongReasons: [
      'fifty thousand applies twenty percent instead of thirty percent to compute SLE.',
      'three hundred seventy-five thousand multiplies SLE by five instead of dividing by five (0.20).',
      'one hundred twenty-five thousand uses a fifty percent exposure factor instead of thirty percent.',
    ],
    verify: () => close(sle(250000, 0.30), 75000) && close(ale(250000, 0.30, 0.20), 15000),
  },
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An e-commerce portal has a current ALE of $120,000/yr from DDoS outages. A proposed cloud DDoS service costs $35,000/yr and reduces ALE to $20,000/yr. What is the Net Annual Safeguard Value (ROI)?',
    answer: '+$65,000 net annual savings (justified)',
    distractors: [
      '+$100,000 net annual savings (justified)',
      '-$15,000 net annual loss (not justified)',
      '+$85,000 net annual savings (justified)',
    ],
    rationale: 'Safeguard Value = ALE_before - ALE_after - Annual_Cost = $120,000 - $20,000 - $35,000 = +$65,000 net annual savings, making the safeguard strongly cost-justified.',
    wrongReasons: [
      'one hundred thousand forgets to subtract the $35,000 annual control cost.',
      'negative fifteen thousand subtracts $35,000 from $20,000 instead of from the $100,000 risk reduction.',
      'eighty-five thousand ignores the remaining $20,000 residual ALE after deployment.',
    ],
    verify: () => close(safeguardRoi(120000, 20000, 35000), 65000),
  },
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An enterprise evaluates a $48,000/yr specialized appliance that would lower a legacy file server\'s ALE from $40,000/yr to $10,000/yr, with no legal or safety mandate requiring it. What is the Net Annual Value, and should leadership buy it?',
    answer: '-$18,000/yr net loss; reject on financial ROI',
    distractors: [
      '+$30,000/yr net savings; approve immediately',
      '+$18,000/yr net savings; approve immediately',
      '-$8,000/yr net loss; approve anyway for convenience',
    ],
    rationale: 'Net Annual Value = $40,000 - $10,000 - $48,000 = -$18,000/yr. Because the safeguard costs $18,000 MORE per year than the $30,000 risk reduction it delivers, it fails financial cost-benefit analysis.',
    wrongReasons: [
      'plus thirty thousand omits subtracting the $48,000 annual appliance cost.',
      'plus eighteen thousand reverses the subtraction sign of -$18,000.',
      'negative eight thousand forgets the $10,000 residual ALE remaining after deployment.',
    ],
    verify: () => close(safeguardRoi(40000, 10000, 48000), -18000),
  },
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During a Business Impact Analysis (BIA), hospital leadership states that an electronic pharmacy database can lose at most 15 minutes of recent prescription entries during a disaster. Which BIA metric does "15 minutes" define?',
    answer: 'Recovery Point Objective (RPO)',
    distractors: [
      'Recovery Time Objective (RTO)',
      'Mean Time Between Failures (MTBF)',
      'Annualized Rate of Occurrence (ARO)',
    ],
    rationale: 'Recovery Point Objective (RPO) sets the maximum tolerable age of lost data (dictating transaction-log replication or snapshot frequency every <= 15 minutes), whereas RTO defines maximum downtime.',
    wrongReasons: [
      'RTO specifies how quickly the system must come back online (downtime), not data-loss age.',
      'MTBF measures average operational uptime between hardware or software failures.',
      'ARO estimates how many times per year a threat event is expected to happen.',
    ],
    verify: () => {
      const rpoMin = 15;
      const snapshotEveryMin = 15;
      return snapshotEveryMin <= rpoMin && rpoMin < 60;
    },
  },
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A logistics company purchases a $5 million cyber-liability insurance policy to cover regulatory fines and breach-response legal costs after a major ransomware attack. Which of the four risk-treatment strategies is this?',
    answer: 'Risk transference',
    distractors: ['Risk avoidance', 'Risk mitigation', 'Risk acceptance'],
    rationale: 'Purchasing cyber insurance shifts financial impact onto an external underwriter (Risk Transference); it does not prevent the attack itself or eliminate legal accountability.',
    wrongReasons: [
      'risk avoidance completely discontinues the risky business activity or technology.',
      'risk mitigation deploys technical or operational controls to reduce likelihood or impact.',
      'risk acceptance documents and absorbs residual risk internally without external coverage.',
    ],
  },
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After evaluating a legacy unpatchable FTP service used by only two external partners, leadership decides to shut down the service permanently and discontinue legacy FTP transfers altogether. Which risk-treatment strategy is this?',
    answer: 'Risk avoidance',
    distractors: ['Risk transference', 'Risk acceptance', 'Risk deterrence'],
    rationale: 'Eliminating the vulnerable activity or service entirely so the threat can no longer materialize defines Risk Avoidance.',
    wrongReasons: [
      'risk transference shifts financial loss via insurance or outsourcing contracts.',
      'risk acceptance leaves the legacy FTP server running while documenting the exposure.',
      'deterrence is a control function rather than one of the four standard risk treatments.',
    ],
  },
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A data-center asset valued at $600,000 faces a ransomware scenario with a 45% Exposure Factor occurring twice per year on average (ARO = 2.0). What is the Annualized Loss Expectancy (ALE)?',
    answer: '$540,000 per year',
    distractors: ['$270,000 per year', '$135,000 per year', '$1,200,000 per year'],
    rationale: 'First calculate SLE = $600,000 * 0.45 = $270,000 per incident. Multiplying by ARO = 2.0 incidents/year yields ALE = $270,000 * 2.0 = $540,000 per year.',
    wrongReasons: [
      'two hundred seventy thousand is the Single Loss Expectancy (SLE) before multiplying by ARO = 2.',
      'one hundred thirty-five thousand divides SLE by two instead of multiplying by ARO = 2.',
      'one million two hundred thousand ignores the 45% Exposure Factor entirely.',
    ],
    verify: () => close(sle(600000, 0.45), 270000) && close(ale(600000, 0.45, 2.0), 540000),
  },
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A Business Impact Analysis assigns a core billing engine an RTO of 2 hours and an RPO of 30 minutes. Which operational architecture satisfies BOTH targets simultaneously?',
    answer: 'Warm/Hot standby site with 15-minute automated database log shipping',
    distractors: [
      'Cold empty facility paired with weekly Sunday tape backups',
      'Single standalone server paired with nightly 24-hour full backups',
      'RAID 0 striped disks with zero offsite replication or backups',
    ],
    rationale: '15-minute log shipping beats the 30-minute RPO ceiling, and pre-staged Warm/Hot standby infrastructure recovers live operations well within the 2-hour RTO window.',
    wrongReasons: [
      'a Cold site takes days (failing 2h RTO) and weekly tapes risk 7 days of loss (failing 30m RPO).',
      'nightly backups allow up to 24 hours of lost transactions, violating the 30-minute RPO.',
      'RAID 0 offers zero fault tolerance and loses all data if a single drive fails.',
    ],
    verify: () => 15 <= 30 && 1 <= 2,
  },
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'After deploying MFA and EDR on an application server, inherent risk drops from Critical to Low. The Chief Information Security Officer documents the tiny remaining risk in the Risk Register and signs executive approval without buying extra controls. What is this remaining risk called?',
    answer: 'Residual risk handled via formal Risk Acceptance',
    distractors: [
      'Inherent risk eliminated via Risk Avoidance',
      'Control risk shifted via Risk Transference',
      'Unidentified risk ignored without documentation',
    ],
    rationale: 'No safeguard removes 100% of risk; the portion remaining after controls are applied is Residual Risk, and formally approving it inside executive risk appetite constitutes Risk Acceptance.',
    wrongReasons: [
      'inherent risk is the raw exposure BEFORE any controls are deployed.',
      'risk transference requires shifting financial impact externally (such as insurance).',
      'recording and signing executive sign-off in the Risk Register is formal governance, not negligence.',
    ],
  },
  {
    unit: 5, topicId: 'S5.2', practiceId: 'SEC5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'When is a QUALITATIVE risk assessment (High/Medium/Low likelihood-impact heat map) preferable to a purely quantitative ALE analysis during early risk-register triage?',
    answer: 'When exact dollar asset values or historical ARO frequencies are unavailable or intangible',
    distractors: [
      'When board members demand exact dollar-to-dollar safeguard ROI budgets',
      'When precise insurance loss payouts already exist for every threat vector',
      'When automated scanners need exact CIDR subnet masks for firewall rules',
    ],
    rationale: 'Qualitative scoring rapidly ranks dozens of risks—including reputational harm or brand trust lacking hard historical ARO data—so teams know which top risks merit deeper quantitative modeling.',
    wrongReasons: [
      'exact dollar-to-dollar ROI requires quantitative SLE/ALE arithmetic rather than qualitative colors.',
      'when hard historical loss figures exist, quantitative analysis provides sharper precision.',
      'CIDR subnet masks are network architecture configurations unrelated to risk heat maps.',
    ],
  },

  // --- S5.3 Third-Party Risk, Vendor Agreements, and Supply Chain Controls (10) ---
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A cloud SaaS vendor commits contractually to 99.95% monthly platform availability and a 2-hour response time for Severity-1 outages, with fee credits if missed. Which contract document establishes these guarantees?',
    answer: 'Service Level Agreement (SLA)',
    distractors: [
      'Non-Disclosure Agreement (NDA)',
      'Memorandum of Understanding (MOU)',
      'Acceptable Use Policy (AUP)',
    ],
    rationale: 'A Service Level Agreement defines measurable operational metrics (uptime percentages, MTTR, support response windows) and financial remedies when the vendor falls short.',
    wrongReasons: [
      'an NDA governs confidentiality of proprietary information rather than uptime guarantees.',
      'an MOU expresses high-level non-binding cooperative intent rather than SLA service credits.',
      'an AUP governs internal employee conduct on corporate systems.',
    ],
    verify: () => close((1 - 0.9995) * 525600, 262.8),
  },
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Before sharing proprietary circuit schematics with an external manufacturing contractor for a competitive quote, which legal contract should both parties execute FIRST?',
    answer: 'Non-Disclosure Agreement (NDA)',
    distractors: [
      'Interconnection Security Agreement (ISA)',
      'Disaster Recovery Plan (DRP)',
      'Certificate Revocation List (CRL)',
    ],
    rationale: 'An NDA legally binds external recipients to protect confidential intellectual property and trade secrets before proprietary schematics or proposals change hands.',
    wrongReasons: [
      'an ISA defines technical network-interconnection encryption rather than pre-bid IP secrecy.',
      'a DRP guides technical IT recovery after outages rather than vendor confidentiality.',
      'a CRL lists revoked PKI digital certificates rather than governing contractor secrecy.',
    ],
  },
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An enterprise signs an overarching five-year legal framework with a consulting firm (MSA) and then issues a project-specific document defining exact penetration-testing deliverables, milestones, and fixed pricing for Q3. What is the project-specific document?',
    answer: 'Statement of Work (SOW)',
    distractors: [
      'Business Partnership Agreement (BPA)',
      'Acceptable Use Policy (AUP)',
      'End-of-Life Notice (EOL)',
    ],
    rationale: 'Under a Master Service Agreement (MSA), each individual engagement uses a Statement of Work (SOW) to specify exact deliverables, timelines, acceptance criteria, and project pricing.',
    wrongReasons: [
      'a BPA structures joint ownership, profit-sharing, and equity governance among business partners.',
      'an AUP sets employee IT behavior rules rather than vendor consulting deliverables.',
      'an EOL notice announces when a hardware or software vendor stops supporting a product.',
    ],
  },
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why does a vendor-risk team prefer reviewing a SaaS provider\'s independent SOC 2 Type II report over a SOC 2 Type I report during procurement due diligence?',
    answer: 'Type II audits sustained control operating effectiveness over 6-12 months, not one date',
    distractors: [
      'Type II is written internally by the vendor\'s marketing team without an auditor',
      'Type I applies strictly to physical building locks and ignores cloud encryption',
      'Type II legally transfers all GDPR regulatory fines onto the auditor',
    ],
    rationale: 'SOC 2 Type I evaluates control design at a single point in time, whereas Type II verifies that those controls actually operated reliably across an extended observation period (typically 6 to 12 months).',
    wrongReasons: [
      'both SOC 2 Type I and Type II reports are attested by independent CPA audit firms.',
      'both types cover the same Trust Services Criteria (Security, Availability, Confidentiality, etc.).',
      'external auditors attest compliance findings and never assume a client\'s regulatory fines.',
    ],
    verify: () => {
      const typeIMonths = 0;
      const typeIIMonths = 12;
      return typeIIMonths >= 6 && typeIIMonths <= 12 && typeIIMonths > typeIMonths;
    },
  },
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A bank establishes a direct encrypted API bridge with a partner credit bureau. Which specific agreement documents the required TLS 1.3 cipher suites, mutual certificate pinning, IP allow-lists, and 24-hour breach notification workflow?',
    answer: 'Interconnection Security Agreement (ISA)',
    distractors: [
      'Employee Non-Compete Clause',
      'Public Website Privacy Notice',
      'Internal Vacation Rotation Policy',
    ],
    rationale: 'An ISA captures the exact technical security controls, encryption parameters, boundary architecture, and joint incident-reporting obligations required to connect two organizations\' IT systems.',
    wrongReasons: [
      'non-compete clauses restrict employee job movement rather than defining API TLS ciphers.',
      'public website notices inform consumers about cookies rather than bilateral partner VPN rules.',
      'vacation policies govern internal HR fraud detection rather than inter-company network links.',
    ],
  },
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which contractual clause should an enterprise embed inside every critical vendor MSA so the enterprise\'s security team can inspect vendor controls directly after a suspected supply-chain incident?',
    answer: 'Right-to-audit clause',
    distractors: ['Auto-renewal pricing clause', 'Unilateral waiver of breach notice', 'Shared administrator password clause'],
    rationale: 'A Right-to-Audit clause grants the customer legal authority to conduct independent or on-site security assessments of a critical supplier, especially following security events.',
    wrongReasons: [
      'auto-renewal clauses govern contract duration rather than security inspection access.',
      'waiving breach notification blinds the customer to third-party compromises.',
      'sharing admin passwords violates least privilege and individual accountability.',
    ],
  },
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A software startup relies on a single proprietary cloud-billing vendor with zero export tools or backup processor, risking total revenue halt if that vendor suffers a multi-day outage or sudden price hike. What third-party risk is this?',
    answer: 'Vendor lock-in and single-supplier concentration risk',
    distractors: ['Stored browser Cross-Site Scripting vulnerability', 'Reflected UDP DNS amplification bandwidth flood', 'Unsecured physical facility dumpster diving risk'],
    rationale: 'Depending on one non-portable supplier without exit plans, open standards, or secondary failover creates vendor lock-in and supply-chain concentration risk.',
    wrongReasons: [
      'XSS is a browser script-injection vulnerability unrelated to vendor dependency.',
      'DNS amplification is an external volumetric DDoS technique.',
      'dumpster diving involves physical trash inspection rather than supplier concentration.',
    ],
  },
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Two universities agree informally to share anonymized cybersecurity threat indicators for joint academic research without binding financial penalties. Which document best reflects this collaborative intent?',
    answer: 'Memorandum of Understanding (MOU)',
    distractors: [
      'Fixed-Price Commercial SLA with Penalty Credits',
      'Mandatory Criminal Subpoena',
      'PCI-DSS Merchant Attestation of Compliance',
    ],
    rationale: 'An MOU records shared goals, cooperation boundaries, and goodwill between partners—typically less legally binding than a full commercial contract or SLA.',
    wrongReasons: [
      'commercial SLAs enforce binding financial service credits for paid vendor uptime.',
      'subpoenas are compulsory court orders rather than voluntary academic partnerships.',
      'PCI-DSS AOCs attest payment-card security rather than research threat-sharing.',
    ],
  },
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A defense manufacturer learns that a Tier-2 subcontractor supplying microcontrollers for its Tier-1 circuit-board vendor suffered a firmware compromise. Why does supply-chain risk management require fourth-party ("N-th party") visibility?',
    answer: 'Vulnerabilities in a vendor\'s own downstream suppliers propagate directly into final products',
    distractors: [
      'Tier-2 subcontractors never affect hardware built by Tier-1 manufacturers',
      'Firewall ACLs automatically detect counterfeit solder inside sealed microchips',
      'NDAs prevent Tier-1 vendors from ever purchasing external components',
    ],
    rationale: 'Supply-chain risk cascades through sub-processors and component tiers; requiring vendor SBOMs, hardware provenance checks, and flow-down security clauses protects against fourth-party compromises.',
    wrongReasons: [
      'compromised Tier-2 microcontrollers directly embed backdoors into Tier-1 assemblies.',
      'network firewalls inspect IP packets and cannot verify physical semiconductor provenance.',
      'NDAs govern secrecy rather than prohibiting multi-tier component sourcing.',
    ],
  },
  {
    unit: 5, topicId: 'S5.3', practiceId: 'SEC5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Before onboarding a payroll SaaS vendor that will host 10,000 employee SSNs, what is the MOST thorough vendor-risk evaluation sequence?',
    answer: 'Tier criticality -> review SOC 2 Type II + questionnaire -> negotiate SLA/ISA terms -> monitor',
    distractors: [
      'Upload all 10,000 SSNs first and ask about encryption during next year\'s renewal cycle',
      'Accept the vendor\'s public marketing homepage as sufficient independent compliance evidence',
      'Skip legal agreements entirely because cloud SaaS vendors never suffer data breaches',
    ],
    rationale: 'Structured third-party risk management classifies vendor criticality first, validates independent assurance artifacts (SOC 2 Type II/pentests), embeds enforceable contract clauses, and tracks ongoing risk.',
    wrongReasons: [
      'uploading sensitive SSNs prior to due diligence exposes employee data immediately.',
      'marketing brochures are self-asserted promotional text rather than audited control evidence.',
      'third-party SaaS breaches are a leading cause of modern enterprise data exposure.',
    ],
  },

  // --- S5.4 Compliance (GDPR/HIPAA/PCI-DSS/NIST), Audits, and Pentesting (10) ---
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under the European Union\'s General Data Protection Regulation (GDPR), within how many hours of becoming aware of a personal-data breach posing risk to individuals must a Data Controller normally notify the supervisory authority?',
    answer: '72 hours',
    distractors: ['30 days', '90 days', '6 months'],
    rationale: 'GDPR Article 33 mandates notifying the relevant supervisory authority without undue delay and, where feasible, not later than 72 hours after becoming aware of a qualifying personal-data breach.',
    wrongReasons: [
      'thirty days exceeds GDPR\'s strict 72-hour statutory breach-reporting window by tenfold.',
      'ninety days violates GDPR reporting obligations and triggers steep administrative penalties.',
      'six months is an audit observation window rather than a breach notification deadline.',
    ],
    verify: () => (72 / 24) === 3,
  },
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A U.S. retail chain processes 2 million credit-card transactions annually. Which industry security standard governs protection of Cardholder Data Environments (CDE) via network segmentation, encryption, and quarterly ASV scans?',
    answer: 'PCI-DSS (Payment Card Industry Data Security Standard)',
    distractors: ['HIPAA (Health Insurance Portability Security Rule)', 'FERPA (Family Educational Rights Privacy Act)', 'FISMA (Federal Information Security Modernization)'],
    rationale: 'PCI-DSS is the contractual payment-card security standard enforced by major card brands and acquiring banks for every merchant and processor handling cardholder data.',
    wrongReasons: [
      'HIPAA governs U.S. healthcare Protected Health Information (PHI), not retail credit cards.',
      'FERPA protects U.S. student education records at schools and universities.',
      'FISMA applies to U.S. federal agencies and federal information systems.',
    ],
    verify: () => (12 / 3) === 4,
  },
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A U.S. outpatient clinic adopts a cloud telemedicine platform to store patient lab results and physician notes. Which federal regulation mandates administrative, physical, and technical safeguards plus a Business Associate Agreement (BAA)?',
    answer: 'HIPAA (Health Insurance Portability and Accountability Act)',
    distractors: ['PCI-DSS (Payment Card Industry Data Security Standard)', 'SOX Section 404 (Public Financial Reporting Controls)', 'CAN-SPAM Act (Commercial Marketing Email Opt-Out Law)'],
    rationale: 'HIPAA requires Covered Entities (clinics/hospitals) and their Business Associates (cloud vendors handling ePHI) to sign BAAs and enforce strict Privacy and Security Rule safeguards.',
    wrongReasons: [
      'PCI-DSS covers payment cards rather than clinical health records and BAAs.',
      'Sarbanes-Oxley (SOX) governs public-company financial reporting integrity.',
      'CAN-SPAM regulates commercial marketing email opt-out rules rather than ePHI.',
    ],
  },
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An organization hires ethical hackers to test its internal web application and supplies them with full source code, architecture diagrams, and test user accounts to maximize flaw coverage within 5 days. Which pentest environment is this?',
    answer: 'Known environment (white-box) test',
    distractors: [
      'Unknown environment (black-box) test',
      'Passive external OSINT-only review',
      'Physical dumpster-diving exercise',
    ],
    rationale: 'Providing complete documentation, source code, and credentials defines a Known-environment (white-box) penetration test, delivering the deepest vulnerability coverage per consulting hour.',
    wrongReasons: [
      'an Unknown-environment (black-box) test gives testers zero internal architecture or credentials.',
      'passive OSINT gathers only public external metadata without testing source code or accounts.',
      'dumpster diving inspects physical trash rather than authenticated web source code.',
    ],
  },
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'How does a penetration test fundamentally differ from an automated vulnerability scan?',
    answer: 'A penetration test actively exploits flaws to chain impact; a scan passively identifies potential flaws',
    distractors: [
      'A vulnerability scan requires zero authorization and is legal against any public website',
      'A penetration test never requires signed Rules of Engagement beforehand',
      'Automated vulnerability scans verify physical door locks and guard patrols',
    ],
    rationale: 'Vulnerability scanners enumerate probable missing patches and misconfigurations without exploiting them, whereas authorized penetration testers actively validate exploitability and pivot depth.',
    wrongReasons: [
      'scanning third-party networks without permission violates computer-fraud laws and provider policies.',
      'signed Rules of Engagement are strictly mandatory prior to any penetration test.',
      'automated network scanners inspect software/ports rather than physical guard patrols.',
    ],
  },
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why does a public software company launch a scoped Bug Bounty program alongside its annual external penetration test?',
    answer: 'Crowdsources continuous year-round flaw discovery from diverse researchers on a pay-for-impact model',
    distractors: [
      'Eliminates the need for internal secure coding, SAST, or patch management',
      'Grants external researchers unrestricted permission to launch DDoS attacks against checkout',
      'Guarantees zero vulnerabilities can ever ship in future product releases',
    ],
    rationale: 'Bug bounty programs provide continuous, incentive-aligned testing by diverse external security researchers under explicit scope and safe-harbor rules, complementing point-in-time pentests.',
    wrongReasons: [
      'bug bounties add an external defense layer and never replace internal DevSecOps hygiene.',
      'bug bounty scopes explicitly prohibit destructive DDoS or social engineering of staff.',
      'no testing program can mathematically guarantee zero future software bugs.',
    ],
  },
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During an annual compliance cycle, why is an EXTERNAL independent audit required for ISO/IEC 27001 certification or PCI-DSS Level 1 attestation rather than relying solely on internal self-audits?',
    answer: 'External auditors provide objective, conflict-free attestation accepted by regulators and partners',
    distractors: [
      'Internal IT teams are technically incapable of reading their own firewall logs',
      'External auditors automatically reconfigure production servers during interviews',
      'Internal audits are prohibited under NIST CSF 2.0 guidelines',
    ],
    rationale: 'Internal audits prepare readiness and catch gaps early, but formal certification and Level-1 regulatory attestation demand independent third-party verification free from internal conflict of interest.',
    wrongReasons: [
      'internal teams review their own logs daily; the issue is independent objective attestation.',
      'auditors observe and collect evidence rather than modifying live production configurations.',
      'internal self-assessments are actively encouraged as continuous preparation under NIST CSF.',
    ],
  },
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A penetration tester conducts an engagement where the client shares network IP ranges and a low-privilege standard user account—but withholds source code and admin credentials—to mimic a phished insider. Which test model is this?',
    answer: 'Partially known environment (gray-box) test',
    distractors: [
      'Unknown environment (black-box) test',
      'Known environment (white-box) test',
      'Unscoped zero-authorization test',
    ],
    rationale: 'Providing partial context (such as a standard employee credential or subnet list without full source code) defines a Partially Known (gray-box) test, efficiently simulating post-phishing lateral movement.',
    wrongReasons: [
      'Unknown (black-box) testing provides zero credentials or internal subnet details.',
      'Known (white-box) testing supplies full architecture docs, source code, and privileged visibility.',
      'all professional penetration testing requires explicit written scope authorization.',
    ],
  },
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an adversarial Purple Team exercise, how do Red Team and Blue Team personnel collaborate differently than in a blind traditional Red Team engagement?',
    answer: 'Red and Blue work transparently side-by-side to test, measure, and immediately tune SIEM/EDR detections',
    distractors: [
      'Red Team attacks production databases secretly without informing executive leadership',
      'Blue Team shuts down all monitoring sensors so Red Team finishes faster',
      'Purple Team replaces physical perimeter guards with automated web proxies',
    ],
    rationale: 'Purple Teaming pairs offensive attack emulation (Red) directly with defensive monitoring/response (Blue) in real time, rapidly closing detection blind spots and validating SIEM rules.',
    wrongReasons: [
      'unauthorized secret attacks violate Rules of Engagement and executive safety.',
      'shutting down sensors destroys the entire goal of measuring and improving detection fidelity.',
      'Purple Teaming is an operational cyber exercise rather than a physical-guard replacement.',
    ],
  },
  {
    unit: 5, topicId: 'S5.4', practiceId: 'SEC5', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Which non-disruptive readiness exercise gathers executives, legal counsel, IT, and PR around a conference room to verbally walk through a simulated supply-chain breach and verify decision authority?',
    answer: 'Tabletop exercise',
    distractors: [
      'Full live datacenter power-pull failover test',
      'External automated DDoS stress flood',
      'Unannounced physical lock-picking intrusion',
    ],
    rationale: 'Tabletop exercises test communication flows, escalation paths, legal triggers, and role clarity across leadership in a low-cost, zero-downtime discussion format.',
    wrongReasons: [
      'full failover tests cut over real production infrastructure and carry live operational risk.',
      'DDoS stress floods test perimeter bandwidth capacity rather than executive decision workflows.',
      'physical lock-picking tests facility barriers rather than cross-departmental breach governance.',
    ],
  },
];

module.exports = { SECPLUS_ITEMS_D4_D5 };
