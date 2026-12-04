#!/usr/bin/env node
'use strict';

// CompTIA CySA+ (CS0-003) Native Learning Library Chapters (4 chapters x 5 sections = 20 sections),
// 20 zero-warning inline knowledge checks (key strictly shorter than max distractor, zero stem lexical leakage),
// and 4 accessible SOC/DFIR SVG diagrams + placements.

const { chapterReferences } = require('./comptia_cysa_plus_blueprint.cjs');

const CYSA_CHAPTER_SPECS = [
  {
    domainNumber: 1,
    summary: 'Master SOC log architecture, UTC normalization, network/host/application attack telemetry, MITRE ATT&CK and Diamond Model threat hunting, SIEM/YARA/Sigma/Suricata detection engineering, and cloud/identity/email security monitoring.',
    objective: 'Analyze multi-source security telemetry, decode obfuscated adversary payloads, hunt TTPs using ATT&CK and the Diamond Model, and engineer low-false-positive SIEM, Sigma, YARA, and SOAR detections.',
    sections: [
      {
        heading: 'SOC Log Ingestion, NTP Synchronization & Network Architecture Visibility',
        content: 'Effective Security Operations Center (SOC) analysis starts with complete visibility and synchronized timestamps across endpoints, firewalls, proxies, cloud control planes, and identity providers. Per NIST SP 800-92, every log source must synchronize to authenticated Network Time Protocol (NTP) servers and normalize timestamps to Coordinated Universal Time (UTC) before SIEM correlation; otherwise, cross-zone offsets invert causal chains between initial access and lateral movement. Analysts place Network TAPs or switched SPAN/mirror ports ahead of NAT boundaries so internal private IPv4/IPv6 client addresses are preserved rather than masked behind a single egress interface.',
        keyTerms: ['UTC Log Normalization', 'Authenticated NTP', 'SPAN vs Network TAP', 'Pre-NAT Visibility', 'SIEM EPS Sizing'],
        examples: [
          'Converting a workstation Sysmon ProcessCreate at 14:22:10-05:00 to 19:22:10Z proves it fired 115 seconds before a firewall egress alert at 19:24:05Z.',
          'Deploying a passive optical TAP on an internet demarcation link prevents packet drops under burst load where an oversubscribed switch SPAN port would discard frames.',
        ],
        nonExamples: [
          'Placing packet sensors exclusively outside an outbound PAT firewall, which collapses thousands of internal workstations into one public source IP.',
          'Correlating raw local-time Windows Security Event Logs from Tokyo (+09:00) and Chicago (-06:00) without timezone offsets.',
        ],
        misconception: 'Assuming SIEM ingestion automatically corrects drifted system clocks—SIEMs record both event generation time and receipt time, so unsynchronized host clocks still corrupt multi-host timeline reconstruction.',
        dataRows: [
          ['Passive Network TAP', 'Hardware layer-1 copy preserving full-duplex wire traffic including physical errors', 'Preferred over SPAN when zero packet drop under burst traffic is required'],
          ['Pre-NAT Sensor Placement', 'Captures internal RFC 1918 source IP before firewall SNAT/PAT translation', 'Essential to attribute malicious outbound C2 connections to a specific host'],
          ['Syslog Collector + SIEM', 'Parses, normalizes to UTC, enriches with GeoIP/asset context, and indexes events', 'Calculate daily volume via EPS * avg_bytes * 86,400 seconds'],
        ],
        retrieval: [
          'Why must packet capture or NetFlow sensors inspect traffic before outbound PAT translation?',
          'How do event timestamp and SIEM ingestion timestamp differ when an endpoint was offline during compromise?',
        ],
        transfer: 'Normalize every multi-source log snippet to UTC first, then trace pre-NAT internal source IPs to attribute host behavior accurately.',
        check: {
          prompt: 'A SOC analyst sees outbound C2 traffic from the corporate public IP on an external sensor, yet cannot identify which internal laptop initiated the session. Which sensor placement change resolves this visibility gap?',
          answerIndex: 0,
          choices: [
            'Monitor packets on the inside LAN interface prior to NAT translation.',
            'Increase external firewall syslog verbosity to debug without moving the capture point.',
            'Shorten SIEM log retention from ninety days down to seven days on edge routers.',
            'Disable TLS certificate inspection on the perimeter web proxy for outbound sessions.',
          ],
          rationale: 'Monitoring traffic on the internal interface prior to outbound Network Address Translation (NAT/PAT) preserves the original RFC 1918 private workstation IP address, allowing the SOC to attribute the C2 session to a specific host.',
        },
      },
      {
        heading: 'Malicious Activity Indicators: Network Beaconing, Host Artifacts & Script Obfuscation',
        content: 'CySA+ analysts distinguish benign administrative spikes from adversary indicators across network, host, and application telemetry. On the network, Command-and-Control (C2) agents emit periodic HTTP/HTTPS or DNS beacons randomized with jitter (for example, 60 seconds +/- 20% = 48 to 72 seconds), high-entropy subdomains indicative of Domain Generation Algorithms (DGAs) or DNS tunneling, and TLS JA3/JA3S fingerprints mismatched to spoofed User-Agent strings. On endpoints, Living-off-the-Land Binaries (LOLBins) such as powershell.exe -enc, certutil -urlcache, mshta, rundll32, and regsvr32 execute fileless or Base64-encoded payloads directly in memory while spawning anomalous parent-child process trees like winword.exe -> cmd.exe -> powershell.exe.',
        keyTerms: ['C2 Beacon Jitter', 'DNS Tunneling & DGA Entropy', 'LOLBins (certutil/mshta)', 'Parent-Child Process Anomaly', 'Base64/XOR Deobfuscation'],
        examples: [
          'Spotting winword.exe spawning powershell.exe -nop -w hidden -enc SUVY... immediately flags macro-driven payload execution.',
          'Detecting 4,000 TXT queries per hour with 180-character hex prefixes to a newly registered domain reveals covert DNS data exfiltration.',
        ],
        nonExamples: [
          'Treating legitimate Windows Update svchost.exe children spawned by services.exe from C:\\Windows\\System32 as malware solely due to high HTTPS volume.',
          'Dismissing outbound port 443 sessions with regular 55-to-65-second intervals merely because the destination uses a valid public TLS certificate.',
        ],
        misconception: 'Believing valid HTTPS encryption proves destination legitimacy—modern C2 frameworks routinely provision free automated DV TLS certificates and hide behind CDN reverse proxies.',
        dataRows: [
          ['C2 Beaconing + Jitter', 'Fixed sleep interval modified by +/- percentage variance and small fixed byte payloads', 'Plot inter-arrival time histograms in Zeek/SIEM to expose periodic heartbeats'],
          ['LOLBin Abuse', 'Signed OS binaries (certutil, mshta, bitsadmin, wmic) proxying payload download or execution', 'Alert on command-line flags (-enc, -urlcache, javascript:) rather than binary hash alone'],
          ['Process Hollowing', 'Legitimate suspended process (svchost.exe) unmapped and overwritten with malicious PE code', 'Inspect abnormal parent PID (not services.exe), unsigned memory VADs, and path typos'],
        ],
        retrieval: [
          'Which parent process legitimately spawns svchost.exe on Windows, and what command-line flags signal PowerShell obfuscation?',
          'How does DNS tunneling differ in query length, record type, and subdomain entropy from normal web browsing?',
        ],
        transfer: 'Correlate parent-child process lineage and decoded command-line arguments with network inter-arrival timing before closing suspicious alerts.',
        check: {
          prompt: 'Endpoint telemetry shows winword.exe spawning powershell.exe with "-nop -w hidden -enc" followed by regular 60-second HTTPS posts with 15% timing variance. What activity does this pattern indicate?',
          answerIndex: 0,
          choices: [
            'Macro-triggered fileless execution establishing jittered C2 beaconing.',
            'Scheduled Microsoft Office background telemetry uploading crash diagnostics.',
            'Authorized Group Policy software deployment running under services.exe.',
            'Routine Windows Defender signature synchronization over port 443.',
          ],
          rationale: 'Microsoft Word (winword.exe) spawning hidden encoded PowerShell is a classic malicious macro parent-child chain, and 60-second outbound posts with +/-15% variance reflect jittered Command-and-Control beaconing.',
        },
      },
      {
        heading: 'Threat Intelligence, MITRE ATT&CK, Diamond Model & Hypothesis-Driven Hunting',
        content: 'Proactive threat hunting assumes breach and tests falsifiable hypotheses grounded in threat intelligence rather than waiting for signature alerts. David Bianco\'s Pyramid of Pain ranks indicators by how costly they are for adversaries to change: hash values (trivial), IP addresses (easy), domain names (simple), network/host artifacts (annoying), tools (challenging), and Tactics, Techniques, and Procedures—TTPs (tough). The MITRE ATT&CK framework catalogs enterprise tactics and sub-techniques (such as T1003.001 LSASS Memory credential dumping or T1053.005 Scheduled Task persistence), while the Diamond Model links four core vertices—Adversary, Infrastructure, Capability, and Victim—across socio-political and technical meta-features to pivot across intrusion sets.',
        keyTerms: ['Pyramid of Pain (TTPs)', 'MITRE ATT&CK Sub-Techniques', 'Diamond Model Vertices', 'STIX / TAXII Feeds', 'Hypothesis-Driven Threat Hunting'],
        examples: [
          'Pivoting in the Diamond Model from a known phishing domain (Infrastructure) and custom loader (Capability) to identify targeted financial firms (Victim).',
          'Formulating a hunt hypothesis for ATT&CK T1003.001 by querying Sysmon Event ID 10 (ProcessAccess) targeting lsass.exe with granted access 0x1010.',
        ],
        nonExamples: [
          'Blocking 500 ephemeral SHA-256 hashes from last month\'s feed and assuming the adversary\'s PowerShell credential-harvesting TTP is neutralized.',
          'Running unfocused keyword searches across petabytes of raw logs without an ATT&CK technique hypothesis or baseline.',
        ],
        misconception: 'Equating Indicator-of-Compromise (IOC) retro-matching with threat hunting—true hunting targets behavioral TTPs at the apex of the Pyramid of Pain to uncover novel tools and uncataloged infrastructure.',
        dataRows: [
          ['Pyramid of Pain Apex (TTPs)', 'Adversary behaviors (credential dumping, Kerberoasting, lateral SMB/WMI)', 'Forces threat actors to re-engineer playbooks rather than recompile hashes'],
          ['Diamond Model', 'Adversary <-> Capability <-> Infrastructure <-> Victim relational graph', 'Supports analytic pivoting when one or two vertices are observed'],
          ['STIX & TAXII', 'STIX serializes structured JSON threat intel; TAXII transports feeds over HTTPS', 'Automates machine-readable indicator enrichment into TIP and SIEM platforms'],
        ],
        retrieval: [
          'Why do behavioral detections at the TTP layer outlast SHA-256 hash and IP blocklists on the Pyramid of Pain?',
          'How do STIX and TAXII complement each other in automated threat-intelligence sharing?',
        ],
        transfer: 'Anchor every threat hunt on a specific MITRE ATT&CK technique and data source, then convert confirmed findings into automated SIEM/EDR detections.',
        check: {
          prompt: 'An adversary recompiles its loader nightly to alter file hashes and rotates cloud proxy IPs hourly, yet continues accessing lsass.exe memory in the same way. Targeting which Pyramid of Pain layer imposes the highest cost on this actor?',
          answerIndex: 0,
          choices: [
            'Behavioral TTP analytics detecting credential-dumping process calls.',
            'Automated blocklists importing nightly SHA-256 binary file digests.',
            'Perimeter firewall rules blocking yesterday\'s rotating cloud proxy IPs.',
            'DNS sinkholes targeting single-use domains after campaigns conclude.',
          ],
          rationale: 'Hashes, IP addresses, and disposable domains sit near the bottom of the Pyramid of Pain and are trivial for attackers to rotate, whereas detecting behavioral TTPs (such as Sysmon Event ID 10 process access to lsass.exe) forces costly tradecraft redesign.',
        },
      },
      {
        heading: 'Detection Engineering: SIEM Correlation, Sigma, YARA, Suricata & SOAR Playbooks',
        content: 'Detection engineers author portable, testable rules across host, file, and network inspection layers while automating repetitive triage through Security Orchestration, Automation, and Response (SOAR). Sigma provides vendor-neutral YAML log detections compiled into Splunk SPL, Elastic KQL, or Sentinel KQL using boolean selection and filter blocks. YARA hunts malware families on disk or in memory by combining strings (ASCII, wide, hex, regex) with structural conditions such as uint16(0) == 0x5A4D (Windows PE MZ header) and file-size bounds. Snort and Suricata inspect network packets and application streams (alert http $HOME_NET any -> $EXTERNAL_NET any), while SOAR playbooks enrich alerts via TIP APIs, open tickets, and pause at human-in-the-loop approval gates before isolating production database servers.',
        keyTerms: ['Sigma YAML Log Rules', 'YARA Binary/Memory Matching', 'uint16(0) == 0x5A4D (MZ)', 'Suricata NIDS Signatures', 'SOAR Human-in-the-Loop'],
        examples: [
          'Adding "and not filter_sccmpatch" to a Sigma rule cut daily false positives from 135 down to 5, raising analyst alert precision from 25% to 90%.',
          'Requiring uint16(0) == 0x5A4D and filesize < 2MB in a YARA rule avoids scanning multi-gigabyte ISO archives while targeting portable executables.',
        ],
        nonExamples: [
          'Writing a YARA rule to parse JSON CloudTrail API logs—Sigma or native SIEM queries handle structured event logs, whereas YARA scans files and memory.',
          'Configuring a SOAR playbook to auto-quarantine domain controllers on unverified low-confidence IP reputation hits.',
        ],
        misconception: 'Confusing Sigma, YARA, and Suricata scopes: Sigma targets structured SIEM event logs, YARA scans files/processes/memory buffers for byte/string patterns, and Suricata/Snort inspect live network packets or PCAPs.',
        dataRows: [
          ['Sigma', 'Vendor-agnostic YAML log rule with logsource + detection (selection/filter) blocks', 'Compiles into Splunk SPL, Microsoft Sentinel KQL, or QRadar AQL'],
          ['YARA', 'File and memory pattern matcher using strings ($a) + boolean condition logic', 'uint16(0) == 0x5A4D checks little-endian MZ header on Windows PE binaries'],
          ['SOAR Playbook', 'Automated enrichment, deduplication, ticketing, and gated containment workflows', 'Cuts MTTA/MTTR while keeping human approval on high-impact production actions'],
        ],
        retrieval: [
          'Which detection format (Sigma, YARA, or Suricata) is purpose-built for portable SIEM log rules versus PE binary scanning?',
          'Why does YARA check uint16(0) == 0x5A4D instead of 0x4D5A on x86 little-endian Windows executables?',
        ],
        transfer: 'Match the rule engine strictly to the telemetry substrate—Sigma for logs, YARA for binaries/RAM, Suricata for network traffic—and tune exclusions using precision metrics.',
        check: {
          prompt: 'A SOC team wants one vendor-neutral YAML rule for Windows Event ID 4688 command-line logs that compiles cleanly into both Splunk SPL and Sentinel KQL. Which detection standard fits this requirement?',
          answerIndex: 0,
          choices: [
            'Sigma rules with logsource and selection-not-filter blocks.',
            'YARA rules checking little-endian PE headers across disk images.',
            'Suricata packet signatures inspecting raw Ethernet frame payloads.',
            'OpenIOC XML files restricted to static network socket port numbers.',
          ],
          rationale: 'Sigma is the vendor-neutral YAML detection format specifically designed for structured SIEM and OS event logs (such as Windows Event ID 4688), compiling into backend query languages like Splunk SPL and Microsoft Sentinel KQL.',
        },
      },
      {
        heading: 'Cloud, Identity, Email Authentication (SPF/DKIM/DMARC) & Zero-Trust Telemetry',
        content: 'Modern intrusions frequently bypass perimeter firewalls entirely by compromising SaaS/cloud identities and spoofing business email. Email authentication layers three DNS controls: SPF publishes authorized sending IPv4/IPv6 ranges; DKIM signs message headers and body hashes with a domain private key verified via a public DNS TXT selector; and DMARC enforces alignment between the visible RFC 5322 From domain and SPF/DKIM domains while instructing receivers to monitor (p=none), quarantine (p=quarantine), or reject (p=reject) unaligned mail. In cloud and Zero-Trust identity telemetry, analysts hunt Impossible Travel, MFA fatigue (push bombing) followed by a single acceptance, OAuth illicit consent grants, AWS CloudTrail AssumeRole / PutBucketPolicy anomalies, and Kerberoasting (Event ID 4769 RC4 0x17 service ticket bursts).',
        keyTerms: ['SPF / DKIM / DMARC Alignment', 'MFA Push Fatigue', 'OAuth Illicit Consent Grant', 'Kerberoasting (4769 0x17)', 'Cloud Control-Plane Logs'],
        examples: [
          'Moving DMARC from p=none to p=reject after validating legitimate third-party marketing DKIM selectors blocks exact-domain executive spoofing.',
          'Detecting 18 failed MFA push prompts between 02:11Z and 02:14Z followed by 1 approved login from an unfamiliar ASN reveals an MFA fatigue takeover.',
        ],
        nonExamples: [
          'Publishing an SPF TXT record alone without DMARC, which still permits attackers to spoof the display RFC 5322 From header while passing SPF on a throwaway Return-Path domain.',
          'Treating OAuth application token grants as harmless passwordless logins when they persist even after the victim resets their password.',
        ],
        misconception: 'Assuming resetting a user\'s Active Directory or SSO password revokes malicious OAuth third-party app tokens or active session cookies—analysts must explicitly revoke refresh tokens, sessions, and illicit OAuth consents.',
        dataRows: [
          ['SPF + DKIM + DMARC', 'IP authorization (SPF) + cryptographic signature (DKIM) + From-header alignment policy (DMARC)', 'DMARC p=reject blocks unaligned spoofing and sends RUA aggregate XML reports'],
          ['Kerberoasting (Event ID 4769)', 'Any authenticated user requests TGS tickets for SPNs downgraded to RC4-HMAC (0x17) for offline cracking', 'Mitigate with 25+ char Group Managed Service Accounts (gMSA) and AES-only'],
          ['OAuth Consent Phishing', 'User grants scopes (Mail.ReadWrite, Files.Read.All) to attacker-registered cloud app', 'Survives password resets and MFA; revoke app grant and refresh tokens in IdP'],
        ],
        retrieval: [
          'Why does SPF without DMARC fail to stop spoofing of the human-visible From address in email clients?',
          'Which Windows Security Event ID and encryption type hex code indicate Kerberoasting against service accounts?',
        ],
        transfer: 'During identity or cloud alerts, audit session tokens, OAuth grants, MFA prompt logs, and Kerberos ticket encryption types—not just password authentication events.',
        check: {
          prompt: 'External partners receive spoofed invoices showing the company\'s exact From header domain, even though an SPF record exists; the attacker uses their own Return-Path server. Which DNS control blocks this mismatch?',
          answerIndex: 0,
          choices: [
            'A DMARC record enforcing identifier alignment with p=reject.',
            'Shortening the DNS A-record TTL on the corporate web server.',
            'Adding ptr mechanisms inside the existing SPF TXT record.',
            'Replacing TLS 1.3 opportunistic mail transport with port 25.',
          ],
          rationale: 'SPF validates only the envelope Return-Path (RFC 5321 Mail From) domain, so attackers pass SPF using their own server while spoofing the visible RFC 5322 From header; DMARC enforces domain alignment with SPF/DKIM and instructs receivers to quarantine or reject unaligned messages.',
        },
      },
    ],
  },
  {
    domainNumber: 2,
    summary: 'Design safe enterprise and ICS/OT vulnerability discovery workflows, eliminate false positives across SAST/DAST/SCA/container scans, score and prioritize CVEs with CVSS v3.1/v4.0 + EPSS + CISA KEV, diagnose OWASP web/API/memory flaws, and deploy defense-in-depth compensating controls.',
    objective: 'Configure credentialed, agent, and passive vulnerability assessments, validate scanner findings, calculate risk-based remediation priority using CVSS, EPSS, and CISA KEV, and remediate or mitigate application and infrastructure exposures.',
    sections: [
      {
        heading: 'Vulnerability Discovery: Credentialed vs Non-Credentialed, Agent, Passive & ICS/OT Scanning',
        content: 'Vulnerability management balances depth of visibility against operational stability. Credentialed (authenticated) scans log in via SSH or SMB/WMI with least-privilege read-only audit accounts to inspect exact installed package versions, missing OS patches, and registry settings—dramatically reducing false negatives and banner-based false positives compared to non-credentialed network scans. Endpoint agents solve visibility gaps for roaming laptops and ephemeral cloud instances that are offline during nightly scan windows. Conversely, legacy Industrial Control Systems (ICS), SCADA PLCs, and medical IoT devices often crash when probed by active TCP/UDP vulnerability scanners or Nmap service scripts, requiring passive network traffic monitoring, configuration exports, or isolated lab validation.',
        keyTerms: ['Credentialed vs Unauthenticated Scan', 'Endpoint Vulnerability Agents', 'Passive Traffic Discovery', 'ICS/SCADA PLC Fragility', 'Nmap Timing & NSE'],
        examples: [
          'Switching Linux fleet scans from unauthenticated banner checks to SSH credentialed scans eliminated 80 false positives caused by Red Hat backported security patches.',
          'Monitoring a hospital\'s infusion-pump VLAN with a passive SPAN analyzer instead of active SYN/service probing prevented embedded TCP stack resets.',
        ],
        nonExamples: [
          'Running aggressive Nmap -T5 -A intrusive exploit scripts against live water-treatment Modbus/TCP PLCs during peak production.',
          'Relying on weekly unauthenticated subnet scans to track remote sales laptops that connect via VPN for ten minutes every Friday.',
        ],
        misconception: 'Assuming an unauthenticated scan showing "Apache 2.4.37" on RHEL proves every upstream CVE for 2.4.37 is exploitable—enterprise Linux distributions backport CVE fixes while keeping the base version banner unchanged.',
        dataRows: [
          ['Credentialed Scan', 'Authenticated SSH/WMI/API inspection of local packages, patches, and configs', 'Finds local missing KB/RPM patches and eliminates backport banner false positives'],
          ['Agent-Based Assessment', 'Lightweight host sensor reporting inventory and CVEs continuously over HTTPS', 'Ideal for roaming laptops, air-gapped DMZ hosts, and short-lived cloud VMs'],
          ['Passive Network Scanner', 'Analyzes mirrored SPAN/TAP traffic without transmitting a single probe packet', 'Mandatory first choice for fragile ICS/SCADA PLCs and safety-critical medical devices'],
        ],
        retrieval: [
          'Why do Red Hat/Ubuntu backported patches trigger false positives on unauthenticated banner-grabbing scans?',
          'Which assessment method safely inventories vulnerabilities on fragile Modbus/DNP3 industrial controllers?',
        ],
        transfer: 'Match discovery mechanics to asset tolerance: credentialed or agent-based for IT servers/laptops, and passive SPAN/configuration review for fragile OT/medical assets.',
        check: {
          prompt: 'During a prior active vulnerability scan, legacy manufacturing PLCs rebooted and halted an assembly line. Which approach lets the analyst identify vulnerable PLC firmware without risking downtime?',
          answerIndex: 0,
          choices: [
            'Passive network monitoring on a SPAN port paired with vendor advisories.',
            'Unauthenticated Nmap aggressive timing (-T5) restricted to TCP port 502.',
            'Credentialed SMB administrative scans scheduled every fifteen minutes.',
            'Automated metasploit auxiliary fuzzing modules run at shift handover.',
          ],
          rationale: 'Legacy ICS/SCADA PLCs frequently have fragile embedded network stacks that crash under active probing; passive traffic inspection over a SPAN/TAP port combined with vendor firmware advisories identifies exposures with zero transmitted packets.',
        },
      },
      {
        heading: 'Validating Scan Output: False Positives/Negatives, SAST, DAST, IAST, SCA & Containers',
        content: 'Raw scanner output requires analyst validation before ticketing engineering teams. A false positive reports a vulnerability that is not actually present (common with version banners or WAF-blocked probes), whereas a false negative misses a real exposure (common when unauthenticated scans lack local visibility or plugins are disabled). Across DevSecOps pipelines, Static Application Security Testing (SAST) inspects source code or bytecode pre-build (white-box, pinpointing file and line numbers without running the app); Dynamic Application Security Testing (DAST) attacks running HTTP endpoints from outside (black-box, catching runtime auth/header misconfigurations); Software Composition Analysis (SCA) audits open-source dependency manifests and SBOMs (package-lock.json, pom.xml) for known transitive CVEs; and container image scanners inspect base OS layers and hardcoded secrets in Dockerfiles before registry promotion.',
        keyTerms: ['False Positive vs False Negative', 'SAST (Source Code)', 'DAST (Runtime Black-Box)', 'SCA & SBOM Dependencies', 'Container Layer Scanning'],
        examples: [
          'SCA flagging a vulnerable transitive Jackson-databind version inside pom.xml and generating a CycloneDX SBOM even though first-party Java code passed SAST.',
          'Verifying a suspected false negative by enabling safe local check plugins and supplying SSH credentials after a server with unpatched sudo passed an external port scan.',
        ],
        nonExamples: [
          'Using SAST alone to detect missing Strict-Transport-Security headers injected at runtime by an upstream NGINX reverse proxy.',
          'Closing a critical CVE ticket permanently without verifying patch installation via a targeted credentialed rescan.',
        ],
        misconception: 'Thinking SAST catches vulnerable third-party open-source libraries—SAST analyzes proprietary source logic, while SCA specifically maps open-source dependencies and transitive packages against CVE databases.',
        dataRows: [
          ['SAST', 'Static white-box analysis of source/bytecode early in IDE or CI pull requests', 'Finds SQLi/XSS taint flows with exact line numbers; higher false-positive rate'],
          ['DAST', 'Dynamic black-box fuzzing of a deployed staging application over HTTP/HTTPS', 'Finds runtime auth flaws, CORS/header misconfigs, and server-side issues'],
          ['SCA + SBOM', 'Dependency manifest and Software Bill of Materials audit against NVD/OSV', 'Catches vulnerable open-source libraries (e.g., Log4j, OpenSSL) across builds'],
        ],
        retrieval: [
          'How do SAST, DAST, and SCA differ in what artifact they inspect and what classes of flaws they uncover?',
          'What causes a vulnerability scan false negative versus a backported-banner false positive?',
        ],
        transfer: 'Combine SAST (first-party code), SCA (open-source SBOM), container layer scanning, and DAST (runtime HTTP) for complete CI/CD vulnerability coverage.',
        check: {
          prompt: 'First-party application code passed static review, yet security needs to identify known CVEs hidden inside transitive open-source npm and Maven libraries across every build. Which pipeline control addresses this need?',
          answerIndex: 0,
          choices: [
            'Software Composition Analysis (SCA) generating and auditing an SBOM.',
            'Unauthenticated external port scanning against the production load balancer.',
            'Manual peer code review focused strictly on custom CSS stylesheets.',
            'Passive NetFlow sampling between internal microservices and DNS.',
          ],
          rationale: 'Software Composition Analysis (SCA) parses package manifests and lockfiles to build a Software Bill of Materials (SBOM) and flag known vulnerabilities in direct and transitive open-source libraries.',
        },
      },
      {
        heading: 'CVSS v3.1/v4.0 Vector Analysis, EPSS Probability & CISA KEV Prioritization',
        content: 'Prioritizing thousands of CVEs by CVSS Base Score alone wastes remediation cycles because many CVSS 9.0+ bugs are never exploited while some CVSS 7.5 flaws face active ransomware campaigns. In CVSS v3.1, analysts read vector strings directly: Attack Vector (AV:N Network > A Adjacent > L Local > P Physical), Attack Complexity (AC:L Low > H High), Privileges Required (PR:N None > L Low > H High), User Interaction (UI:N None > R Required), Scope (S:C Changed when a bug in a guest VM or web app compromises the host hypervisor or victim browser origin vs S:U Unchanged), and Confidentiality/Integrity/Availability impacts (C/I/A: N/L/H). Mature programs combine technical severity (CVSS), threat probability over the next 30 days (FIRST Exploit Prediction Scoring System, EPSS 0.00-1.00), confirmed active exploitation (CISA KEV catalog), and asset criticality/internet exposure.',
        keyTerms: ['CVSS Vector String (AV/AC/PR/UI/S/CIA)', 'Scope Changed (S:C)', 'CVSS v4.0 Supplemental/Threat', 'EPSS 30-Day Probability', 'CISA KEV Active Exploitation'],
        examples: [
          'Prioritizing an internet-facing VPN gateway with CVSS 7.5, EPSS 0.91, and CISA KEV listing ahead of an isolated lab tool with CVSS 9.8, EPSS 0.01, and AV:L.',
          'Recognizing S:C in CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N (6.1) because a vulnerable web server (authority A) causes script execution in the user\'s browser security context (authority B).',
        ],
        nonExamples: [
          'Patching an internal air-gapped printer CVE (CVSS 8.8, EPSS 0.004, not in KEV) before an internet-exposed CISA KEV RCE rated CVSS 7.8.',
          'Reading UI:R as "no user action needed"—UI:R means a victim must click a link, open a file, or visit a page for exploitation to succeed.',
        ],
        misconception: 'Treating CVSS Base Score as a measure of exploit likelihood or business risk—CVSS Base reflects intrinsic technical severity, whereas EPSS estimates exploitation probability and CISA KEV confirms real-world active exploitation.',
        dataRows: [
          ['CVSS v3.1 / v4.0 Base', 'Intrinsic severity (0.0-10.0: Low 0.1-3.9, Med 4.0-6.9, High 7.0-8.9, Crit 9.0-10.0)', 'S:C indicates cross-boundary impact (VM escape, XSS, firewall -> internal LAN)'],
          ['EPSS (0.00 - 1.00)', 'Data-driven probability a CVE will be exploited in the wild within 30 days', 'Separates weaponized CVEs (e.g., 0.88) from theoretical bugs (e.g., 0.01)'],
          ['CISA KEV + Asset Context', 'Confirmed active exploitation + internet reachability + crown-jewel data sensitivity', 'Top emergency patching trigger regardless of whether CVSS is 7.5 or 9.8'],
        ],
        retrieval: [
          'What does S:C (Scope Changed) signify in a CVSS v3.1 vector string?',
          'How do CVSS Base Score, EPSS, and CISA KEV complement one another during patch prioritization?',
        ],
        transfer: 'Rank remediation queues by (CISA KEV / active exploit + high EPSS + internet exposure + mission-critical data) first, using CVSS vectors to verify attack preconditions.',
        check: {
          prompt: 'Which vulnerability represents the most urgent emergency patching priority for an enterprise SOC?',
          answerIndex: 0,
          choices: [
            'Internet-facing edge gateway CVE (CVSS 7.8, EPSS 0.92, listed in CISA KEV).',
            'Isolated test workstation CVE (CVSS 9.8, EPSS 0.01, AV:L, no public exploit).',
            'Internal print-spooler CVE (CVSS 8.4, EPSS 0.03, blocked at VLAN ACLs).',
            'Staging CLI utility CVE (CVSS 9.1, UI:R, PR:H, offline build runner).',
          ],
          rationale: 'Combining confirmed active exploitation in the wild (CISA KEV), a 92% 30-day exploitation probability (EPSS 0.92), and direct internet exposure makes the CVSS 7.8 edge gateway flaw far higher real-world risk than unexploited internal higher-CVSS findings.',
        },
      },
      {
        heading: 'Web, API & Software Vulnerabilities: SQLi, XSS, SSRF, IDOR/BOLA, CSRF & Memory Flaws',
        content: 'Analysts regularly inspect HTTP logs and source snippets to classify application-layer attacks aligned with the OWASP Top 10. SQL Injection (SQLi) injects untrusted predicates (\' OR 1=1--, UNION SELECT, WAITFOR DELAY) into concatenated queries and is remediated via parameterized prepared statements. Cross-Site Scripting (XSS) executes attacker JavaScript in victim browsers and requires context-aware output encoding plus Content-Security-Policy (CSP). Server-Side Request Forgery (SSRF) tricks a backend server into fetching internal URLs such as cloud instance metadata (http://169.254.169.254/latest/meta-data/)—mitigated via strict URL allowlists and IMDSv2 session tokens. Broken Object Level Authorization (BOLA / IDOR) lets authenticated user A read user B\'s record (/api/invoices/1042 -> 1043), while Cross-Site Request Forgery (CSRF) abuses ambient browser cookies without anti-CSRF tokens or SameSite=Strict/Lax.',
        keyTerms: ['Parameterized Queries (SQLi)', 'SSRF & Cloud IMDSv2 (169.254.169.254)', 'IDOR / BOLA Object Authz', 'Context-Aware Encoding & CSP (XSS)', 'TOCTOU Race & Buffer Overflow'],
        examples: [
          'Spotting `GET /fetch?preview=http://169.254.169.254/latest/meta-data/iam/security-credentials/` in web logs identifies an SSRF attempt to steal cloud IAM role keys.',
          'Replacing string-concatenated SQL ("SELECT * FROM users WHERE id=" + req.id) with bound parameters (? / $1) prevents SQLi even if WAF rules are bypassed.',
        ],
        nonExamples: [
          'Relying on client-side JavaScript input length checks or TLS certificates to stop SQL injection or IDOR authorization bypasses.',
          'Confusing CSRF (forging state-changing requests using a victim\'s session cookie) with XSS (injecting executable script into responses).',
        ],
        misconception: 'Believing input blocklists (stripping single quotes or <script>) remediate injection—attackers bypass naive filters with encoding, alternate event handlers (onload=), or hex literals, whereas parameterized queries and context-aware output encoding solve the root cause.',
        dataRows: [
          ['SQL Injection (SQLi)', 'Concatenated user input alters SQL AST (UNION SELECT, SLEEP/WAITFOR)', 'Fix: Parameterized prepared statements / bound ORM variables'],
          ['SSRF', 'Server fetches attacker-supplied internal URI (169.254.169.254, 127.0.0.1)', 'Fix: Destination allowlist, disable redirects, enforce AWS IMDSv2 hop-limit 1'],
          ['IDOR / BOLA', 'Authenticated user changes object ID parameter without per-record ownership check', 'Fix: Server-side object-level authorization check on every request'],
        ],
        retrieval: [
          'Why does enforcing IMDSv2 (PUT token request with TTL) help defend cloud instances against classic GET-based SSRF?',
          'What root-cause fix eliminates SQL injection versus Broken Object Level Authorization (IDOR/BOLA)?',
        ],
        transfer: 'Inspect where untrusted input lands in the HTTP request/response lifecycle to distinguish SQLi (DB parser), XSS (DOM/HTML), SSRF (server HTTP client), and IDOR (missing object ownership check).',
        check: {
          prompt: 'Web proxy logs reveal an external request to `/api/webhook?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/prod-role` returning HTTP 200. Which vulnerability and cloud hardening control address this exposure?',
          answerIndex: 0,
          choices: [
            'Server-Side Request Forgery (SSRF); enforce outbound allowlists and IMDSv2.',
            'Cross-Site Request Forgery (CSRF); enable SameSite=Lax on browser cookies.',
            'Reflected Cross-Site Scripting (XSS); add X-Frame-Options DENY headers.',
            'Directory Traversal; hash user passwords with Argon2id and unique salts.',
          ],
          rationale: 'Supplying the link-local cloud metadata address (169.254.169.254) to a server-side URL parameter is classic Server-Side Request Forgery (SSRF) aimed at stealing temporary IAM role credentials; restricting outbound server fetches via allowlists and requiring session-oriented IMDSv2 block it.',
        },
      },
      {
        heading: 'Remediation, Compensating Controls, Microsegmentation & Configuration Hardening',
        content: 'When vendor patches exist and change windows allow, full remediation (patching, upgrading, or removing vulnerable code) eliminates the flaw. However, legacy ERP dependencies, medical certifications, or zero-day gaps without vendor fixes require compensating controls—layered defenses that reduce exploitability or blast radius without altering the vulnerable binary itself. High-value compensating controls include WAF virtual patching rules, VLAN/Zero-Trust microsegmentation ACLs restricting management ports (RDP 3389, SMB 445, SSH 22) to hardened jump hosts, host-based application allowlisting, disabling unnecessary services, TLS cipher hardening, and CIS Benchmark / DISA STIG baseline enforcement verified via SCAP/OVAL compliance scans.',
        keyTerms: ['Remediation vs Compensating Control', 'WAF Virtual Patching', 'Zero-Trust Microsegmentation', 'CIS Benchmarks & DISA STIGs', 'SCAP / OVAL Drift Auditing'],
        examples: [
          'Deploying a WAF virtual patch + internal NACL/firewall ACL restricting admin paths to a jump-host /32 while a vendor develops a hotfix for a legacy billing portal.',
          'Applying CIS Level 1 OS baselines with automated SCAP drift checks to disable SMBv1, anonymous LDAP binds, and LLMNR/NetBIOS name poisoning.',
        ],
        nonExamples: [
          'Documenting a risk exception with zero compensating controls on an internet-exposed server running an unpatched remote-code-execution service.',
          'Treating cyber-liability insurance (risk transfer) as a technical compensating control that prevents adversary exploitation.',
        ],
        misconception: 'Calling a WAF rule or network ACL "remediation"—virtual patches and segmentation are mitigations/compensating controls because the underlying vulnerable code remains on the asset until patched or decommissioned.',
        dataRows: [
          ['Remediation', 'Applies vendor patch, code fix, or permanent feature removal to eliminate the CVE', 'Confirm closure with a targeted credentialed verification rescan'],
          ['Compensating Control', 'Alternative technical safeguard (WAF virtual patch, jump-host ACL, MFA, isolation)', 'Required whenever business/clinical constraints delay patching'],
          ['CIS / STIG Hardening', 'Standardized secure configuration baselines audited via SCAP/OVAL', 'Shrinks attack surface by disabling legacy protocols (SMBv1, TLS 1.0, Telnet)'],
        ],
        retrieval: [
          'How does a compensating control differ from full vulnerability remediation and from risk transfer?',
          'Which compensating controls protect an unpatchable legacy clinical server that must remain operational for 60 days?',
        ],
        transfer: 'Always pair approved patch deferrals or zero-day exposures with verifiable compensating controls (microsegmentation, WAF virtual patching, MFA/jump-host isolation) and an expiration date.',
        check: {
          prompt: 'A FDA-regulated lab server runs software that breaks if OS patches are applied before vendor recertification next quarter. Which action provides the strongest immediate technical compensating control?',
          answerIndex: 0,
          choices: [
            'Enforce microsegmented VLAN ACLs reachable solely via an MFA jump host.',
            'Purchase additional cyber-insurance coverage and leave all ports exposed.',
            'Suppress the CVE permanently in the vulnerability scanner without network changes.',
            'Force-install the uncertified OS patch overnight without informing lab owners.',
          ],
          rationale: 'Isolating the unpatchable server inside a strictly microsegmented VLAN with host/firewall ACLs allowing access solely from an MFA-protected jump host reduces network exploitability and blast radius without violating clinical recertification rules.',
        },
      },
    ],
  },
  {
    domainNumber: 3,
    summary: 'Execute the NIST SP 800-61 incident response lifecycle across Cyber Kill Chain and MITRE ATT&CK stages: classify severity, contain active intrusions without tipping off adversaries or destroying volatile RAM evidence, maintain forensic chain of custody, analyze memory/registry/PCAP artifacts, and validate clean recovery.',
    objective: 'Lead incident triage, containment, volatile-first digital forensics, persistence eradication, and post-incident lessons learned in alignment with NIST SP 800-61 Rev. 2.',
    sections: [
      {
        heading: 'Attack Frameworks: Cyber Kill Chain, MITRE ATT&CK Progression & Lateral Movement',
        content: 'Incident responders map observed alerts onto structured intrusion models to determine how far an attacker has progressed and what artifacts to hunt next. Lockheed Martin\'s Cyber Kill Chain models seven linear perimeter-to-objective phases: Reconnaissance, Weaponization, Delivery, Exploitation, Installation, Command & Control (C2), and Actions on Objectives. MITRE ATT&CK expands post-exploitation visibility across 14 non-linear enterprise tactics—including Execution, Persistence, Privilege Escalation, Defense Evasion, Credential Access, Discovery, Lateral Movement (Pass-the-Hash over SMB 445, WinRM 5985/5986, RDP 3389, WMI, PsExec service creation Event ID 7045), Collection, and Exfiltration—helping responders anticipate lateral pivots inside Active Directory and cloud environments.',
        keyTerms: ['Cyber Kill Chain (7 Phases)', 'ATT&CK Lateral Movement', 'Pass-the-Hash & Golden Ticket', 'Windows Event ID 7045 / 4624 Type 3', 'Staging & Exfiltration'],
        examples: [
          'Observing Event ID 4624 Logon Type 3 (NTLM) followed immediately by Event ID 7045 (new service PSEXESVC) across twelve servers indicates SMB lateral movement.',
          'Blocking outbound C2 callbacks severs Kill Chain Phase 6 before the actor reaches Phase 7 (ransomware encryption / data exfiltration).',
        ],
        nonExamples: [
          'Assuming the Cyber Kill Chain models insider threats or cloud API token abuse cleanly without MITRE ATT&CK\'s granular post-compromise tactics.',
          'Treating Logon Type 2 (interactive keyboard login) as remote network SMB lateral movement (which records Logon Type 3 or RDP Type 10).',
        ],
        misconception: 'Confusing Windows 4624 Logon Types during lateral-movement triage: Type 2 is local console, Type 3 is network (SMB/WMI/Pass-the-Hash), Type 7 is workstation unlock, and Type 10 is RemoteInteractive (RDP).',
        dataRows: [
          ['Cyber Kill Chain', 'Recon -> Weaponization -> Delivery -> Exploitation -> Installation -> C2 -> Objectives', 'Strong for perimeter campaign disruption and executive stage summaries'],
          ['Logon Type 3 + Event 7045', 'Network SMB logon paired with remote Windows service installation (PsExec/SMBExec)', 'Classic East-West lateral movement signature across domain endpoints'],
          ['Golden Ticket (krbtgt)', 'Forged Kerberos TGT signed with stolen AD krbtgt hash granting domain-wide persistence', 'Requires resetting the krbtgt account password TWICE across replication'],
        ],
        retrieval: [
          'Which Windows 4624 Logon Types distinguish SMB network lateral movement from interactive RDP sessions?',
          'Why must Active Directory administrators reset the krbtgt password twice to evict a Golden Ticket adversary?',
        ],
        transfer: 'Map every confirmed IOC to its Kill Chain / ATT&CK tactic so containment scopes the entire blast radius rather than whacking one infected workstation.',
        check: {
          prompt: 'SIEM logs show one admin account authenticating via Logon Type 3 to fourteen file servers within two minutes, each immediately logging System Event ID 7045 for a randomly named binary in ADMIN$. What phase is occurring?',
          answerIndex: 0,
          choices: [
            'Automated SMB service-based lateral movement (PsExec-style execution).',
            'External port-scanning reconnaissance against public DMZ web servers.',
            'Physical local console logins (Logon Type 2) by datacenter technicians.',
            'Benign Group Policy password-complexity auditing on domain controllers.',
          ],
          rationale: 'Rapid network logons (Event ID 4624 Type 3) paired with new service creation (Event ID 7045) running binaries out of the ADMIN$ share is the textbook telemetry signature of PsExec/SMBExec lateral movement.',
        },
      },
      {
        heading: 'NIST SP 800-61 Lifecycle: Triage, Containment Strategies & Isolation Trade-Offs',
        content: 'NIST SP 800-61 Rev. 2 organizes incident handling into four cyclical phases: (1) Preparation, (2) Detection and Analysis, (3) Containment, Eradication, and Recovery, and (4) Post-Incident Activity. Once Detection and Analysis confirms a true-positive incident and assigns severity, responders prioritize Containment to stop ongoing damage (such as active ransomware encryption or data exfiltration) BEFORE beginning permanent eradication or patching. Containment tactics must balance speed, forensic preservation, and adversary tipping: EDR network quarantine (isolating host NIC traffic except to the EDR management server) halts lateral spread while keeping the machine powered ON so RAM, running processes, and decryption keys remain intact—whereas yanking power destroys volatile memory and prematurely shutting down a C2 domain before scoping all infected hosts can trigger adversary dead-man switches.',
        keyTerms: ['NIST SP 800-61 Four Phases', 'EDR Host Network Quarantine', 'Short-Term vs Long-Term Containment', 'Sandbox / Sinkhole Monitoring', 'Adversary Tipping Risk'],
        examples: [
          'Placing three ransomware-staging hosts into EDR network isolation immediately halts SMB encryption spread while preserving live RAM for key/process capture.',
          'Using DNS sinkholing during scoping to enumerate every internal endpoint still beaconing to the attacker\'s C2 domain before revoking credentials simultaneously.',
        ],
        nonExamples: [
          'Pulling the power cord on a compromised application server running fileless memory-resident malware, wiping the sole forensic artifacts.',
          'Reimaging the first infected laptop ten minutes into an APT investigation before identifying which domain accounts and servers were compromised.',
        ],
        misconception: 'Jumping straight to reimaging or password resets on the first detected host during a coordinated intrusion—uncoordinated piecemeal eradication tips off the threat actor to pivot to backup persistence channels.',
        dataRows: [
          ['1. Preparation', 'IR playbooks, jump kits, NTP/SIEM logging, pre-staged out-of-band comms, tabletop drills', 'Completed before any incident occurs'],
          ['2. Detection & Analysis', 'Alert triage, IOC validation, scope discovery, severity classification, ticket creation', 'Distinguishes benign anomalies/false positives from confirmed incidents'],
          ['3. Containment -> Eradication -> Recovery', 'Isolate spread (EDR/VLAN), preserve forensics, remove root cause/persistence, restore cleanly', 'Containment ALWAYS precedes eradication and volatile forensics precedes reboot!'],
        ],
        retrieval: [
          'Why is EDR network isolation superior to powering off a host when containing fileless or ransomware intrusions?',
          'In NIST SP 800-61, what is the risk of eradicating a single foothold before scoping all compromised accounts and hosts?',
        ],
        transfer: 'Contain lateral blast radius immediately via network/EDR isolation while keeping compromised systems powered on until volatile forensic triage completes.',
        check: {
          prompt: 'EDR alerts on fileless PowerShell activity and active SMB probing from an accounting workstation. Which immediate action best contains lateral spread while preserving volatile forensic evidence?',
          answerIndex: 0,
          choices: [
            'Place the host in EDR network containment while keeping it powered on.',
            'Hold the physical power button to shut the workstation down at once.',
            'Format the NVMe drive and redeploy the gold Windows image immediately.',
            'Email the suspected user on corporate Exchange asking them to reboot.',
          ],
          rationale: 'EDR network containment blocks all East-West SMB and outbound C2 traffic immediately while leaving the system running so responders can capture volatile RAM, injected PowerShell buffers, and live socket states.',
        },
      },
      {
        heading: 'Digital Forensics: Order of Volatility (RFC 3227), Chain of Custody & Legal Hold',
        content: 'Sound digital forensics preserves evidence admissibility and integrity from collection through courtroom or regulatory review. Per IETF RFC 3227, responders collect artifacts strictly from MOST volatile to LEAST volatile: (1) CPU registers and L1/L2/L3 cache, (2) system RAM, kernel/process tables, ARP cache, and active network sockets, (3) swap/pagefile and local NVMe/SSD/HDD storage, (4) remote SIEM/centralized logs, and (5) offline archival media/backups. Physical drives are imaged using hardware write-blockers (or read-only cloud volume snapshots) to generate bit-stream forensic clones (dd, dcfldd, FTK Imager), verified by matching SHA-256 cryptographic hashes of the original and forensic image before working strictly on a secondary analysis copy. Every transfer of physical or digital evidence is logged on a Chain of Custody form (who, what, when, where, why, hash), while Legal Counsel issues a Legal Hold suspending automated log/email retention deletion.',
        keyTerms: ['Order of Volatility (RFC 3227)', 'Hardware Write-Blocker', 'Bit-Stream Image & SHA-256 Hash', 'Chain of Custody Log', 'Legal Hold Preservation'],
        examples: [
          'Capturing a 16 GB RAM dump (winpmem/LiME) and netstat/ARP tables BEFORE acquiring a write-blocked bit-stream disk image and computing SHA-256 digests.',
          'Issuing a Legal Hold to freeze 30-day rolling Exchange and Slack auto-deletion policies when insider intellectual-property theft is suspected.',
        ],
        nonExamples: [
          'Mounting a suspect\'s original SSD read-write on an investigator\'s laptop without a write-blocker, altering file access timestamps and invalidating hash parity.',
          'Analyzing the sole master forensic image directly instead of generating a verified working copy.',
        ],
        misconception: 'Thinking a standard file-level copy/backup equals a bit-stream forensic image—file copies skip unallocated clusters, slack space, deleted MFT entries, and volume shadow copies where deleted malware often hides.',
        dataRows: [
          ['Order of Volatility', 'CPU Registers/Cache -> RAM/Network State -> Disk/Swap -> Remote Logs -> Archival Backups', 'Capture RAM and live sockets BEFORE shutting down or imaging disk'],
          ['Write-Blocker + SHA-256', 'Blocks OS write commands during bit-stream acquisition; proves image matches source bit-for-bit', 'Always perform forensic analysis on a verified clone, never original media'],
          ['Chain of Custody & Legal Hold', 'Chronological custody transfer log + legal directive freezing routine data purge', 'Protects admissibility in litigation, HR termination, or law-enforcement referral'],
        ],
        retrieval: [
          'List the five RFC 3227 evidence tiers in strict order from most volatile to least volatile.',
          'Why is a bit-stream image paired with a hardware write-blocker and SHA-256 hash required over a normal folder backup?',
        ],
        transfer: 'Follow the forensic triad on every collection: volatile-first capture (RAM before disk), write-blocked bit-stream hashing (SHA-256), and unbroken Chain of Custody.',
        check: {
          prompt: 'An incident responder arrives at a running Linux web server suspected of running an in-memory rootkit and needs admissible evidence. Which collection sequence respects RFC 3227 Order of Volatility?',
          answerIndex: 0,
          choices: [
            'Dump RAM and live network sockets first, then capture a bit-stream disk image.',
            'Reboot into a live USB to image the disk first, then inspect system memory.',
            'Archive offsite tape backups first, then copy /var/log, then dump system RAM.',
            'Run apt-get upgrade to patch the kernel before recording active TCP connections.',
          ],
          rationale: 'RFC 3227 mandates collecting the most volatile artifacts first: live system RAM, running processes, and active network connections vanish on reboot or power loss, so they must be captured before imaging persistent disk storage.',
        },
      },
      {
        heading: 'Artifact Triage: Memory Analysis, Windows Registry/MFT, Linux Persistence & PCAPs',
        content: 'Deep-dive DFIR correlates memory, filesystem, and packet artifacts to uncover stealthy persistence and anti-forensics. Memory frameworks like Volatility inspect RAM images (pslist vs psscan to spot unlinked DKOM hidden processes, malfind to locate RWX executable injected memory regions without backing DLLs on disk, and netscan for closed/active sockets). On Windows disks, responders examine Registry Run/RunOnce keys, Services, WMI Event Consumers, Scheduled Tasks, Shimcache/Amcache, Prefetch (.pf execution counts and last-run times), and NTFS $MFT ($STANDARD_INFORMATION vs $FILE_NAME timestamp discrepancies revealing timestomping!). On Linux, persistence hides in crontabs, systemd unit files, ~/.ssh/authorized_keys, LD_PRELOAD shared-library hijacking (/etc/ld.so.preload), and SUID binaries; in Wireshark/Zeek PCAPs, responders reconstruct HTTP streams, JA3 hashes, and SMB/Kerberos lateral flows.',
        keyTerms: ['Volatility (psscan / malfind)', 'NTFS $MFT Timestomping ($SI vs $FN)', 'Prefetch & Amcache Execution', 'Linux LD_PRELOAD & Cron/systemd', 'PCAP Stream Reconstruction'],
        examples: [
          'Comparing Volatility pslist (doubly linked EPROCESS list) against psscan (pool tag scan) reveals a rootkit process unlinked from Task Manager.',
          'Spotting a binary whose $STANDARD_INFORMATION creation date is 2019 while its kernel-controlled $FILE_NAME MFT timestamp is 03:14Z today proves timestomping.',
        ],
        nonExamples: [
          'Concluding a deleted dropper never ran because the EXE is gone from C:\\Temp—Windows Prefetch (.pf) and Amcache still prove historical execution and SHA-1 hash.',
          'Checking /etc/crontab alone on Linux while overlooking user crontabs, systemd timers, and /etc/ld.so.preload userland rootkits.',
        ],
        misconception: 'Trusting standard Windows Explorer "Date Created/Modified" ($STANDARD_INFORMATION) timestamps—malware easily forges $SI via SetFileTime APIs, whereas $FILE_NAME inside the NTFS $MFT is updated only by the Windows kernel.',
        dataRows: [
          ['Volatility malfind / psscan', 'Finds RWX injected shellcode/PEs in RAM and pool-scanned hidden processes', 'Essential for Cobalt Strike / reflective DLL memory-resident implants'],
          ['NTFS $SI vs $FN ($MFT)', 'Compares user-modifiable $STANDARD_INFORMATION against kernel-only $FILE_NAME', '$SI years older than $FN is definitive proof of anti-forensic timestomping'],
          ['Prefetch / Amcache / Shimcache', 'Records executable run counts, last execution timestamps, paths, and SHA-1 hashes', 'Proves program execution even after the attacker deletes the malware binary'],
        ],
        retrieval: [
          'How does comparing NTFS $STANDARD_INFORMATION against $FILE_NAME expose adversary timestomping?',
          'Which Volatility plugins uncover unlinked hidden processes versus RWX injected memory segments?',
        ],
        transfer: 'Cross-verify attacker anti-forensics by pairing unforgeable kernel/pool structures ($FN, psscan, Prefetch/Amcache) against user-visible listings.',
        check: {
          prompt: 'During NTFS disk forensics, a suspicious DLL in System32 displays a 2020 creation date in $STANDARD_INFORMATION, but its $FILE_NAME attribute in the $MFT was created two hours ago. What technique occurred?',
          answerIndex: 0,
          choices: [
            'Anti-forensic timestomping to blend the new DLL with OS files.',
            'Standard Windows Update servicing preserving upstream build dates.',
            'NTP stratum drift between the domain controller and BIOS clock.',
            'BitLocker full-volume encryption re-indexing NTFS metadata blocks.',
          ],
          rationale: 'Attackers invoke user-mode APIs to backdate $STANDARD_INFORMATION timestamps so newly dropped binaries blend in with legitimate OS files, but only the NTFS kernel updates $FILE_NAME—exposing timestomping.',
        },
      },
      {
        heading: 'Eradication, Sanitization, Clean Recovery Validation & Post-Incident Lessons Learned',
        content: 'Only after scoping all compromised assets and preserving forensic evidence does the IR team execute coordinated Eradication and Recovery. Eradication removes every persistence mechanism, webshell, rogue scheduled task, illicit OAuth grant, backdoor SSH key, and compromised credential—rebuilding rooted hosts from known-good golden images or immutable Infrastructure-as-Code templates rather than attempting manual surgical cleanup of kernel rootkits, and verifying backup snapshots in an isolated sandbox before restoration so dormant webshells are not re-infected! During Recovery, systems return to production in phased waves with heightened SIEM/EDR watchlists to confirm zero C2 re-establishment. Within days of closure, NIST SP 800-61 Phase 4 conducts a blameless Lessons Learned review producing concrete detection, control, and playbook updates.',
        keyTerms: ['Coordinated Eradication', 'Golden-Image Rebuild vs Cleanup', 'Isolated Backup Verification', 'NIST SP 800-88 Sanitization', 'Blameless Lessons Learned'],
        examples: [
          'Scanning and booting a 14-day-old backup snapshot inside an isolated VLAN before cutover prevented redeploying a webshell planted 21 days earlier.',
          'Reimaging compromised hypervisors from signed golden images, rotating all domain/service/krbtgt credentials, and monitoring egress DNS for 30 days.',
        ],
        nonExamples: [
          'Deleting a single ransomware executable while leaving the attacker\'s compromised VPN service account and scheduled task active.',
          'Restoring yesterday\'s backup directly onto production when dwell-time analysis shows the attacker planted persistence three weeks ago.',
        ],
        misconception: 'Restoring the most recent pre-encryption backup blindly—because adversary dwell time often spans days or weeks before ransomware detonation, recent backups frequently contain backdoors that must be hunted and cleaned before production cutover.',
        dataRows: [
          ['Eradication', 'Gold-image rebuilds, patch root-cause CVE, revoke tokens/certs, rotate krbtgt/admin secrets', 'Execute simultaneously across scoped footholds to prevent actor re-entry'],
          ['Phased Recovery', 'Validate clean backups in isolated staging, restore critical tiers by RTO/RPO, intensify monitoring', 'Watch closely for beacon callbacks from missed persistence'],
          ['Lessons Learned (Phase 4)', 'Blameless post-incident retrospective updating SIEM rules, playbooks, and training', 'Feeds directly back into NIST SP 800-61 Phase 1 (Preparation)'],
        ],
        retrieval: [
          'Why can restoring yesterday\'s clean-looking backup re-compromise an environment after a multi-week dwell-time intrusion?',
          'How do NIST SP 800-61 Phase 4 outputs feed back into Phase 1?',
        ],
        transfer: 'Compare adversary earliest-compromise timestamp (dwell time start) against backup dates, rebuild from immutable gold images, and close the loop with SIEM rule updates.',
        check: {
          prompt: 'Forensics confirms an attacker planted a web shell on May 2 and detonated ransomware on May 18. Why is restoring the May 17 nightly server backup directly to production dangerous?',
          answerIndex: 0,
          choices: [
            'Pre-detonation snapshots captured during dwell time retain dormant backdoors.',
            'Nightly snapshots overwrite hardware write-blockers on forensic drives.',
            'Restoring snapshots older than twelve hours invalidates TLS certificates.',
            'Incremental backups cannot restore NTFS file permissions across web-root directories.',
          ],
          rationale: 'Because adversary dwell time began on May 2, any full-image backup taken between May 2 and May 18 still harbors the implanted web shell and unpatched initial-access vulnerability unless rebuilt cleanly and patched prior to exposure.',
        },
      },
    ],
  },
  {
    domainNumber: 4,
    summary: 'Translate technical vulnerability and DFIR findings into actionable stakeholder communications: govern remediation SLAs and formal risk exceptions, address operational patching inhibitors, manage out-of-band legal/regulatory incident notifications, author executive vs technical root-cause reports, and track MTTD/MTTA/MTTR/dwell-time KPIs.',
    objective: 'Produce audience-tailored vulnerability and incident reports, govern SLAs and risk-acceptance exceptions, coordinate legal/PR/regulatory communications, and measure SOC operational effectiveness.',
    sections: [
      {
        heading: 'Vulnerability Reporting, Remediation SLAs, Risk Acceptance & Exception Governance',
        content: 'Effective vulnerability reporting aligns technical remediation queues with formal organizational Service Level Agreements (SLAs) and risk governance. Mature policies bind remediation deadlines to composite risk tiers—for example: Emergency/CISA KEV within 24-72 hours, Critical within 7-14 days, High within 30 days, and Medium within 60-90 days—measuring compliance percentage per asset owner. When a business unit cannot meet an SLA, security analysts NEVER silently suppress findings; instead, they route a time-bound Risk Exception / Risk Acceptance request to an authorized risk owner or executive leadership documenting business justification, quantified exposure (SLE/ALE or likelihood/impact), mandatory compensating controls, and a hard expiration/re-review date tracked in the Risk Register.',
        keyTerms: ['Risk-Tiered Remediation SLAs', 'Time-Bound Risk Exception', 'Risk Register Governance', 'Risk Acceptance vs Mitigation vs Avoidance', 'Asset-Owner Accountability'],
        examples: [
          'Recording a 60-day executive-signed Risk Exception in the Risk Register with jump-host ACL compensating controls while a legacy ERP upgrade is tested.',
          'Tracking SLA compliance across business units (46 of 50 Critical CVEs closed within 7 days = 92.0% compliance, flagging 4 overdue assets for escalation).',
        ],
        nonExamples: [
          'Allowing a junior SOC analyst or application developer to self-approve indefinite risk acceptance on an internet-facing critical SQLi.',
          'Marking CVEs "Resolved" in the dashboard as soon as a patch ticket is opened rather than after a verification rescan passes.',
        ],
        misconception: 'Thinking security analysts own or sign off on business risk acceptance—analysts quantify technical risk and validate compensating controls, while accountable business/executive risk owners formally sign risk-acceptance exceptions.',
        dataRows: [
          ['Risk Mitigation', 'Reduces likelihood or impact via patching, hardening, or compensating controls', 'Default response for actionable vulnerabilities'],
          ['Risk Acceptance (Exception)', 'Formal, time-bound sign-off by authorized leadership logged in the Risk Register', 'Must specify expiration date and compensating controls; never permanent'],
          ['Risk Avoidance / Transfer', 'Avoidance decommissions the risky feature/system; Transfer shifts financial loss (insurance)', 'Insurance transfers financial cost only—never stops technical compromise'],
        ],
        retrieval: [
          'Who holds authority to sign a formal Risk Acceptance exception, and what four elements must the exception record contain?',
          'When may a vulnerability ticket legitimately transition to Closed/Verified?',
        ],
        transfer: 'Require every overdue SLA item either to schedule emergency remediation or obtain an executive-signed, time-bound Risk Register exception backed by compensating controls.',
        check: {
          prompt: 'An e-commerce director asks the vulnerability analyst to hide a Critical payment-gateway CVE for six months so holiday code freezes are not disrupted. What is the analyst\'s proper governance action?',
          answerIndex: 0,
          choices: [
            'Route a time-bound risk exception with compensating controls for executive sign-off.',
            'Delete the vulnerability plugin ID from future PCI segment scan policies.',
            'Sign a permanent risk-acceptance waiver personally on behalf of finance.',
            'Reboot the production payment gateway unannounced during checkout peak.',
          ],
          rationale: 'Analysts never suppress valid findings or self-accept business risk; deferring remediation past SLA requires documenting compensating controls and routing a formal, time-bound exception to authorized executive risk owners for Risk Register approval.',
        },
      },
      {
        heading: 'Compliance Mapping, Remediation Inhibitors & Change-Control Coordination',
        content: 'Real-world vulnerability remediation frequently collides with organizational inhibitors: contractual Memorandum of Understanding (MOU) / Service Level Agreement (SLA) uptime guarantees (such as 99.99% = max 4.32 minutes unplanned monthly downtime!), peak seasonal change freezes, proprietary vendor certification lock-in, end-of-life (EOL) operating systems lacking vendor patches, and scarce maintenance windows. CySA+ analysts partner with Change Advisory Boards (CABs) to leverage rolling cluster drains, Blue/Green or Canary deployments, and emergency change procedures for active zero-days—while mapping technical controls directly to regulatory frameworks (PCI DSS 4.0 for cardholder data, HIPAA Security Rule for ePHI, GDPR for EU personal data, FISMA/FedRAMP NIST SP 800-53, and ISO/IEC 27001).',
        keyTerms: ['Remediation Inhibitors (EOL / Uptime SLA)', 'Change Advisory Board (CAB)', 'Emergency Patch Change Path', 'Rolling / Blue-Green Patching', 'PCI DSS / HIPAA / NIST 800-53 Mapping'],
        examples: [
          'Using load-balancer connection draining across a 4-node cluster to apply Critical OS patches with zero downtime during a 99.99% SLA contract.',
          'Creating a funded network-isolation and migration roadmap when an End-of-Life Windows Server 2012 appliance can no longer receive vendor patches.',
        ],
        nonExamples: [
          'Treating a routine Medium-severity internal CVE as an unapproved midnight emergency change bypassing CAB regression testing.',
          'Leaving an EOL server directly exposed on the corporate LAN indefinitely because "no patch exists in the scanner."',
        ],
        misconception: 'Assuming strict uptime SLAs forbid timely patching—high-availability rolling updates, Blue/Green cutovers, and pre-defined CAB emergency-change paths allow rapid patching without breaching uptime commitments.',
        dataRows: [
          ['End-of-Life (EOL) System', 'Vendor no longer releases security patches for newly discovered CVEs', 'Isolate in microsegmented VLAN, restrict access, and fund replacement/decommission'],
          ['Strict Uptime SLA (99.99%)', 'Allows <= 52.6 min/year (~4.32 min/month) service interruption', 'Use HA rolling node drains or Blue/Green cutovers approved via CAB'],
          ['Regulatory Mapping', 'Links technical CVEs/controls to PCI DSS (CDE), HIPAA (ePHI), GDPR, SOX, FISMA', 'Elevates remediation priority when regulated data scopes are exposed'],
        ],
        retrieval: [
          'How many minutes of monthly downtime does a 99.99% SLA allow, and how do teams patch within that budget?',
          'What is the long-term strategic fix versus immediate tactical defense for an End-of-Life (EOL) operating system?',
        ],
        transfer: 'Pair every remediation inhibitor with an architectural or governance enabler: HA rolling deploys for uptime SLAs, emergency CAB paths for KEV zero-days, and isolation + sunset plans for EOL assets.',
        check: {
          prompt: 'An internal database runs an End-of-Life OS that the vendor no longer patches, yet finance needs read-only historical tax queries for nine months until migration finishes. Which plan best manages this inhibitor?',
          answerIndex: 0,
          choices: [
            'Isolate the legacy asset behind strict jump-host ACLs and a sunset date.',
            'Expose the database to all subnets so accountants avoid VPN logins.',
            'Install unofficial third-party kernel binaries downloaded from public developer forums.',
            'Exclude the subnet from SIEM monitoring until decommissioning completes.',
          ],
          rationale: 'When End-of-Life (EOL) status prevents vendor patching, microsegmenting the asset behind strict least-privilege jump-host ACLs, heightening SIEM/EDR monitoring, and enforcing a funded decommissioning deadline manages risk safely.',
        },
      },
      {
        heading: 'Incident Communication Plans, Out-of-Band Channels, Legal/PR & Breach Notification',
        content: 'During an active security incident, uncontrolled communication can alert the threat actor or create regulatory liability. If adversaries have compromised Active Directory, Microsoft 365/Exchange, or corporate Slack, discussing containment timing over those channels lets the attacker watch the IR team in real time—requiring pre-arranged, encrypted Out-of-Band (OOB) communication channels before executing coordinated eviction. Stakeholder communication follows the Incident Response Plan\'s RACI matrix: Legal Counsel and Privacy Officers evaluate statutory breach-notification clocks (such as GDPR\'s 72-hour supervisory authority rule, SEC 4-business-day Form 8-K materiality disclosure, HIPAA breach rules, or PCI forensic investigator engagement); Public Relations / Corporate Communications handles media and customer statements; HR joins insider-threat cases; and Law Enforcement / CISA coordination is routed through Legal and executive leadership.',
        keyTerms: ['Out-of-Band (OOB) IR Channels', 'RACI Escalation Matrix', 'GDPR 72-Hour / SEC 4-Day Rules', 'Legal Privilege & PR Alignment', 'Insider-Threat HR/Legal Coordination'],
        examples: [
          'Shifting all IR bridge calls and IOC sharing to a pre-provisioned external Signal/dedicated cloud tenant after discovering Exchange EWS token theft.',
          'Escalating confirmed exfiltration of 40,000 EU customer records immediately to Legal and the Data Protection Officer (DPO) to meet GDPR\'s 72-hour window.',
        ],
        nonExamples: [
          'Posting live domain-wide krbtgt password-reset schedules inside corporate email while the threat actor holds Domain Admin privileges.',
          'Having a Tier-2 SOC analyst post technical speculation on social media or call external journalists directly without Legal/PR authorization.',
        ],
        misconception: 'Believing SOC analysts contact regulators, customers, or journalists directly upon spotting data exfiltration—external breach notifications are strictly governed by Legal Counsel, Executive Leadership, and Corporate Communications.',
        dataRows: [
          ['Out-of-Band (OOB) Channel', 'Pre-provisioned encrypted voice/chat independent of corporate AD/SSO/email', 'Prevents adversaries inside corporate mail/chat from monitoring IR plans'],
          ['Legal / DPO / Executive', 'Determines breach materiality, statutory clocks (72h GDPR, 4d SEC), and law enforcement', 'Engage immediately upon suspected PII/PHI/PCI or material impact'],
          ['HR + Legal (Insider Case)', 'Coordinates access revocation, legal hold, and employee interview protocol', 'Never confront suspected insiders directly from the SOC desk'],
        ],
        retrieval: [
          'Why must responders switch to pre-staged Out-of-Band communication channels during an Active Directory or email compromise?',
          'Which internal teams govern regulatory breach notifications and public customer statements?',
        ],
        transfer: 'Verify whether corporate identity/mail could be adversary-monitored before sharing IR plans, and route all external regulatory, law-enforcement, and media communications through Legal and Executive channels.',
        check: {
          prompt: 'Responders confirm an APT actor holds Exchange Organization Management permissions and is reading executive mailboxes. How should the IR team coordinate tonight\'s domain-wide containment and credential reset?',
          answerIndex: 0,
          choices: [
            'Move all IR coordination to a pre-staged encrypted out-of-band channel.',
            'Send encrypted-subject calendar invites over the existing Exchange tenant.',
            'Broadcast a company-wide Slack announcement two hours before eviction.',
            'Post the server isolation spreadsheet on an internal SharePoint site.',
          ],
          rationale: 'When corporate email or identity infrastructure is compromised, adversaries monitor internal mail, calendars, and SSO-linked collaboration tools; switching immediately to an independent, pre-staged encrypted out-of-band channel prevents tipping off the actor.',
        },
      },
      {
        heading: 'Audience-Tailored Reporting: Executive Summaries, Technical RCA & Evidence Appendices',
        content: 'A single raw packet dump fails executives just as a high-level slide deck fails firewall engineers; CySA+ analysts tailor structure, abstraction, and actionability to each audience. Executive and Board reports emphasize business impact, affected services/revenue, regulatory/customer exposure, current containment status, root-cause summary, and strategic investment or risk decisions using clear trend visuals. Technical IT/Engineering reports provide exact CVE IDs, CVSS/EPSS context, affected hostnames/IPs, reproduction or validation artifacts, concrete patch/configuration steps, and verification commands. Formal Post-Incident Root-Cause Analysis (RCA) distinguishes proximate technical triggers (e.g., an unpatched VPN appliance) from systemic root causes (e.g., shadow-IT edge devices missing from asset discovery and patch governance).',
        keyTerms: ['Executive vs Technical Framing', 'Systemic Root-Cause Analysis (RCA)', 'Timeline of Events (UTC)', 'Actionable Remediation Steps', 'Asset Inventory Completeness'],
        examples: [
          'Presenting the Board with a 1-page brief quantifying 94% Critical SLA compliance, 2 risk-accepted legacy exceptions, and $0 customer data loss.',
          'Delivering sysadmins a host-grouped remediation worklist with exact package versions, CIS benchmark diffs, and post-patch verification checks.',
        ],
        nonExamples: [
          'Handing the CFO a 400-page raw Nessus XML export containing 18,000 ungrouped informational TLS and ICMP plugin outputs.',
          'Stopping RCA at "human clicked a phishing link" without fixing missing DMARC p=reject, FIDO2 phishing-resistant MFA, and egress C2 filtering.',
        ],
        misconception: 'Blaming "user error" as the final root cause in an incident report—mature RCA identifies the missing technical and procedural guardrails (MFA, least privilege, segmentation, email auth) that allowed one click to become a breach.',
        dataRows: [
          ['C-Suite / Board Report', 'Business risk trends, operational/financial impact, regulatory posture, budget/exception asks', 'Concise KPIs, SLA trendlines, and strategic risk trade-offs'],
          ['IT / DevOps Engineering Report', 'Asset-grouped CVEs, CVSS/EPSS/KEV priority, exact fix version/config, test steps', 'Deduplicated, validated, and mapped to specific system owners'],
          ['Forensic / Legal Appendix', 'UTC chronological timeline, SHA-256 evidence hashes, Chain of Custody, scoped IOCs', 'Fact-only, non-speculative evidentiary record'],
        ],
        retrieval: [
          'How do C-suite executive summaries differ in content and metrics from engineering remediation worklists?',
          'Why must Root-Cause Analysis push past proximate triggers ("a user clicked") to systemic control gaps?',
        ],
        transfer: 'Match every report section to the decision its reader must make: risk/resource allocation for executives, concrete fix/verify steps for engineers, and evidentiary facts for Legal.',
        check: {
          prompt: 'The Chief Financial Officer requests a 10-minute briefing on last week\'s contained ransomware incident prior to a board meeting. Which report content best fits this audience?',
          answerIndex: 0,
          choices: [
            'Service downtime, monetary and regulatory exposure, recovery posture, and budget asks.',
            'Raw Volatility malfind hex memory dumps and 2,000 Suricata packet inspection signatures.',
            'Line-by-line Python deobfuscation scripts and NTFS $MFT record offsets.',
            'Ungrouped CSV exports of every informational port scan across dev subnets.',
          ],
          rationale: 'Executive and C-suite stakeholders need clear business impact (downtime, financial/data exposure, regulatory obligations), current operational recovery status, systemic root cause, and strategic investment decisions rather than raw forensic hex dumps.',
        },
      },
      {
        heading: 'SOC & Vulnerability Metrics (KPIs & KRIs): MTTD, MTTA, MTTR, Dwell Time & Alert Fidelity',
        content: 'Quantitative Key Performance Indicators (KPIs) and Key Risk Indicators (KRIs) prove whether SOC detection engineering and vulnerability management are improving over time. Across the incident timeline: Dwell Time measures total time an adversary operates undetected plus uncontained inside the environment (most commonly Compromise-to-Detection); Mean Time to Detect (MTTD) averages elapsed time from malicious activity onset to SIEM/EDR alert generation or analyst detection; Mean Time to Acknowledge (MTTA) averages alert queue wait time until triage begins; and Mean Time to Respond / Contain / Recover (MTTR) averages time from detection to full containment and restoration. Alert Fidelity tracks True Positive Rate and Precision = TP / (TP + FP), while Vulnerability KRIs track Mean Time to Remediate Critical CVEs, KEV backlog = 0, and % of externally facing assets under continuous scan coverage.',
        keyTerms: ['Dwell Time', 'MTTD / MTTA / MTTR', 'Alert Precision TP / (TP + FP)', 'Scan Coverage %', 'KEV Overdue KRI'],
        examples: [
          'Automating SOAR enrichment cut MTTA from 42 minutes down to 3 minutes, while EDR isolation playbooks cut MTTR from 6 hours down to 28 minutes.',
          'Tuning noisy correlation rules raised alert precision from 20% (40 TP / 160 FP) to 80% (40 TP / 10 FP), eliminating analyst alert fatigue.',
        ],
        nonExamples: [
          'Celebrating "total alerts closed per shift" as the sole SOC KPI, which incentivizes analysts to auto-close complex intrusions without investigating.',
          'Reporting 100% patch compliance when 30% of cloud VPC subnets are excluded from discovery scans (shadow IT blind spots).',
        ],
        misconception: 'Equating low MTTA (fast ticket pickup) with low MTTD—if an attacker compromises a VPN on June 1, triggers an alert on June 11 (MTTD = 10 days), and an analyst claims the ticket in 4 minutes (MTTA = 4 min), the organization still suffered a 10-day blind dwell window!',
        dataRows: [
          ['MTTD (Mean Time to Detect)', 'Average time from initial compromise/malicious event to detection alert', 'Lowered by better telemetry coverage, threat hunting, and TTP rules'],
          ['MTTA (Mean Time to Acknowledge)', 'Average queue time from alert firing to analyst/SOAR triage start', 'Lowered by SOAR auto-triage, deduplication, and 24x7 shift staffing'],
          ['MTTR (Mean Time to Respond)', 'Average time from detection to containment, eradication, and service recovery', 'Lowered by pre-authorized EDR isolation playbooks and rehearsed runbooks'],
        ],
        retrieval: [
          'Distinguish MTTD, MTTA, MTTR, and Dwell Time along a chronological intrusion timeline.',
          'Why can 99% patch compliance on scanned hosts still mask severe enterprise risk if asset discovery coverage is 68%?',
        ],
        transfer: 'Compute MTTD, MTTA, MTTR, and Alert Precision (TP / [TP + FP]) separately so leadership sees whether bottlenecks sit in visibility (MTTD), queue triage (MTTA), or containment execution (MTTR).',
        check: {
          prompt: 'Across four incidents, compromise-to-alert times were 20, 40, 30, and 50 minutes, while alert-to-containment times were 70, 90, 80, and 100 minutes. What are the SOC\'s MTTD and MTTR?',
          answerIndex: 0,
          choices: [
            'MTTD is 35 minutes and MTTR is 85 minutes.',
            'MTTD is 85 minutes and MTTR is 35 minutes.',
            'MTTD is 120 minutes and MTTR is 50 minutes.',
            'MTTD is 25 minutes and MTTR is 110 minutes.',
          ],
          rationale: 'MTTD averages compromise-to-detection durations: (20 + 40 + 30 + 50) / 4 = 140 / 4 = 35 minutes; MTTR averages detection-to-containment/response durations: (70 + 90 + 80 + 100) / 4 = 340 / 4 = 85 minutes.',
        },
      },
    ],
  },
];

function buildCysaDiagrams(chapters) {
  const specs = [
    {
      id: 'cysa-diagram-01',
      chapterIdx: 0,
      title: 'SOC Telemetry Pipeline, Pyramid of Pain & Detection Engineering Substrates',
      caption: 'Pre-NAT/UTC telemetry flows into SIEM/EDR/NDR, mapping Sigma (logs), YARA (files/RAM), and Suricata (network) to TTP hunting.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="SOC Telemetry and Detection Engineering Pipeline"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="20" y="30" width="165" height="160" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="102" y="58" fill="#e0f2fe" font-size="13" font-weight="bold" text-anchor="middle">1. Telemetry + UTC</text><text x="102" y="85" fill="#cbd5e1" font-size="11" text-anchor="middle">Pre-NAT TAP / Zeek</text><text x="102" y="108" fill="#cbd5e1" font-size="11" text-anchor="middle">EDR / Sysmon / Auth</text><text x="102" y="131" fill="#cbd5e1" font-size="11" text-anchor="middle">CloudTrail + DMARC</text><text x="102" y="158" fill="#38bdf8" font-size="11" text-anchor="middle">NTP -&gt; ISO 8601 UTC</text><rect x="210" y="30" width="165" height="160" rx="8" fill="#1e293b" stroke="#818cf8"/><text x="292" y="58" fill="#e0e7ff" font-size="13" font-weight="bold" text-anchor="middle">2. Detection Engines</text><text x="292" y="88" fill="#cbd5e1" font-size="11" text-anchor="middle">Sigma -&gt; SIEM Logs</text><text x="292" y="113" fill="#cbd5e1" font-size="11" text-anchor="middle">YARA -&gt; PE / RAM</text><text x="292" y="138" fill="#cbd5e1" font-size="11" text-anchor="middle">Suricata -&gt; Packets</text><text x="292" y="163" fill="#a5b4fc" font-size="11" text-anchor="middle">Precision = TP/(TP+FP)</text><rect x="400" y="30" width="165" height="160" rx="8" fill="#1e293b" stroke="#34d399"/><text x="482" y="58" fill="#d1fae5" font-size="13" font-weight="bold" text-anchor="middle">3. Threat Hunting</text><text x="482" y="88" fill="#cbd5e1" font-size="11" text-anchor="middle">Pyramid Apex: TTPs</text><text x="482" y="113" fill="#cbd5e1" font-size="11" text-anchor="middle">MITRE ATT&amp;CK IDs</text><text x="482" y="138" fill="#cbd5e1" font-size="11" text-anchor="middle">Diamond Model Pivots</text><text x="482" y="163" fill="#6ee7b7" font-size="11" text-anchor="middle">STIX / TAXII Intel</text><rect x="590" y="30" width="150" height="160" rx="8" fill="#1e293b" stroke="#fbbf24"/><text x="665" y="58" fill="#fef3c7" font-size="13" font-weight="bold" text-anchor="middle">4. SOAR Triage</text><text x="665" y="92" fill="#cbd5e1" font-size="11" text-anchor="middle">Auto-Enrich IOCs</text><text x="665" y="118" fill="#cbd5e1" font-size="11" text-anchor="middle">Human Gate on Prod</text><text x="665" y="146" fill="#fcd34d" font-size="11" text-anchor="middle">Cuts MTTA &amp; MTTR</text></svg>',
      textEquivalent: [
        'Stage 1 (Telemetry & UTC): Capture pre-NAT network TAP/Zeek flows, endpoint Sysmon/EDR events, cloud audit trails, and SPF/DKIM/DMARC logs synchronized via authenticated NTP to UTC.',
        'Stage 2 (Detection Engines): Apply Sigma rules to structured SIEM logs, YARA rules (uint16(0) == 0x5A4D) to files and RAM, and Suricata signatures to network streams while tracking Precision = TP / (TP + FP).',
        'Stage 3 (Threat Hunting): Formulate falsifiable hypotheses targeting behavioural TTPs at the top of the Pyramid of Pain using MITRE ATT&CK and Diamond Model vertices.',
        'Stage 4 (SOAR Triage): Automate enrichment and ticketing while enforcing human-in-the-loop approval before isolating mission-critical production servers.',
      ],
    },
    {
      id: 'cysa-diagram-02',
      chapterIdx: 1,
      title: 'Risk-Based Vulnerability Prioritization: CVSS + EPSS + CISA KEV + Asset Exposure',
      caption: 'Combining intrinsic severity (CVSS), 30-day exploit probability (EPSS), active exploitation (CISA KEV), and compensating controls.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="Risk-Based Vulnerability Prioritization Funnel"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="20" y="35" width="170" height="150" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="105" y="62" fill="#e0f2fe" font-size="13" font-weight="bold" text-anchor="middle">1. Safe Discovery</text><text x="105" y="90" fill="#cbd5e1" font-size="11" text-anchor="middle">Credentialed / Agent (IT)</text><text x="105" y="115" fill="#cbd5e1" font-size="11" text-anchor="middle">Passive SPAN (ICS/PLC)</text><text x="105" y="140" fill="#cbd5e1" font-size="11" text-anchor="middle">SAST + SCA + DAST</text><rect x="210" y="35" width="170" height="150" rx="8" fill="#1e293b" stroke="#f472b6"/><text x="295" y="62" fill="#fce7f3" font-size="13" font-weight="bold" text-anchor="middle">2. Threat &amp; Severity</text><text x="295" y="90" fill="#cbd5e1" font-size="11" text-anchor="middle">CISA KEV (Active Wild)</text><text x="295" y="115" fill="#cbd5e1" font-size="11" text-anchor="middle">EPSS (30d Probability)</text><text x="295" y="140" fill="#cbd5e1" font-size="11" text-anchor="middle">CVSS v3.1/v4.0 Vector</text><rect x="400" y="35" width="165" height="150" rx="8" fill="#1e293b" stroke="#fbbf24"/><text x="482" y="62" fill="#fef3c7" font-size="13" font-weight="bold" text-anchor="middle">3. Asset Context</text><text x="482" y="90" fill="#cbd5e1" font-size="11" text-anchor="middle">Internet-Facing DMZ?</text><text x="482" y="115" fill="#cbd5e1" font-size="11" text-anchor="middle">PII / PHI / PCI Data?</text><text x="482" y="140" fill="#cbd5e1" font-size="11" text-anchor="middle">Validate False Positives</text><rect x="585" y="35" width="155" height="150" rx="8" fill="#1e293b" stroke="#34d399"/><text x="662" y="62" fill="#d1fae5" font-size="13" font-weight="bold" text-anchor="middle">4. Action + Verify</text><text x="662" y="90" fill="#cbd5e1" font-size="11" text-anchor="middle">Patch + Rescan Close</text><text x="662" y="115" fill="#cbd5e1" font-size="11" text-anchor="middle">Or WAF + VLAN ACL</text><text x="662" y="140" fill="#6ee7b7" font-size="11" text-anchor="middle">Compensating Control</text></svg>',
      textEquivalent: [
        'Step 1 (Safe Discovery): Use credentialed scans and agents on standard IT servers/laptops, passive SPAN monitoring on fragile ICS/SCADA PLCs, and SAST + SCA/SBOM + DAST in CI/CD.',
        'Step 2 (Threat & Severity): Combine CISA KEV active exploitation status, FIRST EPSS 30-day exploitation probability, and CVSS v3.1/v4.0 vector preconditions (AV, PR, UI, Scope).',
        'Step 3 (Asset Context): Weigh internet reachability and regulated data sensitivity (PCI/HIPAA/crown jewels) after eliminating backport false positives.',
        'Step 4 (Action & Verify): Remediate via patch + verification rescan, or isolate behind WAF virtual patches and microsegmented jump-host ACLs when patching is inhibited.',
      ],
    },
    {
      id: 'cysa-diagram-03',
      chapterIdx: 2,
      title: 'NIST SP 800-61 Incident Handling & RFC 3227 Volatile-First Forensics Workflow',
      caption: 'Containment precedes eradication; volatile RAM and live sockets are captured prior to write-blocked SHA-256 disk imaging.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="NIST 800-61 and RFC 3227 Forensics Sequence"><rect width="760" height="220" rx="12" fill="#0f172a"/><rect x="18" y="35" width="170" height="150" rx="8" fill="#1e293b" stroke="#38bdf8"/><text x="103" y="62" fill="#e0f2fe" font-size="13" font-weight="bold" text-anchor="middle">1. Detect &amp; Scope</text><text x="103" y="90" fill="#cbd5e1" font-size="11" text-anchor="middle">Validate True Positive</text><text x="103" y="115" fill="#cbd5e1" font-size="11" text-anchor="middle">Map Kill Chain/ATT&amp;CK</text><text x="103" y="140" fill="#cbd5e1" font-size="11" text-anchor="middle">Legal Hold + OOB Comms</text><rect x="206" y="35" width="170" height="150" rx="8" fill="#1e293b" stroke="#f87171"/><text x="291" y="62" fill="#fee2e2" font-size="13" font-weight="bold" text-anchor="middle">2. Contain (Power ON)</text><text x="291" y="90" fill="#cbd5e1" font-size="11" text-anchor="middle">EDR Network Quarantine</text><text x="291" y="115" fill="#cbd5e1" font-size="11" text-anchor="middle">Block East-West SMB</text><text x="291" y="140" fill="#fca5a5" font-size="11" text-anchor="middle">Do NOT Pull Power!</text><rect x="394" y="35" width="175" height="150" rx="8" fill="#1e293b" stroke="#c084fc"/><text x="481" y="62" fill="#f3e8ff" font-size="13" font-weight="bold" text-anchor="middle">3. Volatile-First DFIR</text><text x="481" y="90" fill="#cbd5e1" font-size="11" text-anchor="middle">1. Registers -&gt; 2. RAM/Net</text><text x="481" y="115" fill="#cbd5e1" font-size="11" text-anchor="middle">3. Write-Blocked Disk</text><text x="481" y="140" fill="#d8b4fe" font-size="11" text-anchor="middle">SHA-256 + Custody Log</text><rect x="587" y="35" width="155" height="150" rx="8" fill="#1e293b" stroke="#34d399"/><text x="664" y="62" fill="#d1fae5" font-size="13" font-weight="bold" text-anchor="middle">4. Eradicate &amp; Learn</text><text x="664" y="90" fill="#cbd5e1" font-size="11" text-anchor="middle">Gold Image + krbtgt x2</text><text x="664" y="115" fill="#cbd5e1" font-size="11" text-anchor="middle">Check Dwell vs Backups</text><text x="664" y="140" fill="#6ee7b7" font-size="11" text-anchor="middle">Lessons -&gt; Phase 1</text></svg>',
      textEquivalent: [
        'Phase 1 (Detect & Scope): Confirm true-positive incident, map Kill Chain/ATT&CK blast radius, activate Legal Hold, and shift to Out-of-Band communications if identity/email is compromised.',
        'Phase 2 (Contain with Power ON): Isolate infected hosts via EDR network containment to stop lateral SMB/C2 spread without wiping volatile system RAM.',
        'Phase 3 (Volatile-First DFIR): Capture CPU/RAM and active sockets before acquiring write-blocked bit-stream disk images verified with SHA-256 hashes and Chain of Custody logs.',
        'Phase 4 (Eradicate, Recover & Lessons Learned): Rebuild from golden images, verify backups predate dwell-time compromise, rotate credentials (krbtgt twice), and feed SIEM updates into Preparation.',
      ],
    },
    {
      id: 'cysa-diagram-04',
      chapterIdx: 3,
      title: 'Intrusion Metrics Timeline (Dwell Time, MTTD, MTTA, MTTR) & Stakeholder Reporting',
      caption: 'Measuring detection, queue acknowledgment, and containment intervals alongside executive, engineering, and legal reporting tracks.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" role="img" aria-label="SOC Metrics Timeline MTTD MTTA MTTR and Stakeholder Reporting"><rect width="760" height="220" rx="12" fill="#0f172a"/><line x1="40" y1="75" x2="720" y2="75" stroke="#64748b" stroke-width="3"/><circle cx="60" cy="75" r="7" fill="#ef4444"/><text x="60" y="55" fill="#fca5a5" font-size="11" font-weight="bold" text-anchor="middle">T0: Compromise</text><circle cx="290" cy="75" r="7" fill="#fbbf24"/><text x="290" y="55" fill="#fde68a" font-size="11" font-weight="bold" text-anchor="middle">T1: Alert Fired</text><circle cx="450" cy="75" r="7" fill="#38bdf8"/><text x="450" y="55" fill="#bae6fd" font-size="11" font-weight="bold" text-anchor="middle">T2: Triage Start</text><circle cx="690" cy="75" r="7" fill="#34d399"/><text x="690" y="55" fill="#a7f3d0" font-size="11" font-weight="bold" text-anchor="middle">T3: Contained/Recovered</text><text x="175" y="102" fill="#fda4af" font-size="12" font-weight="bold" text-anchor="middle">MTTD / Pre-Alert Dwell</text><text x="370" y="102" fill="#7dd3fc" font-size="12" font-weight="bold" text-anchor="middle">MTTA</text><text x="570" y="102" fill="#6ee7b7" font-size="12" font-weight="bold" text-anchor="middle">MTTR (Response)</text><rect x="35" y="128" width="215" height="72" rx="8" fill="#1e293b" stroke="#818cf8"/><text x="142" y="150" fill="#e0e7ff" font-size="12" font-weight="bold" text-anchor="middle">Board / C-Suite Brief</text><text x="142" y="172" fill="#cbd5e1" font-size="11" text-anchor="middle">Business Risk, SLA %, Exceptions</text><rect x="272" y="128" width="215" height="72" rx="8" fill="#1e293b" stroke="#34d399"/><text x="380" y="150" fill="#d1fae5" font-size="12" font-weight="bold" text-anchor="middle">Engineering Worklist</text><text x="380" y="172" fill="#cbd5e1" font-size="11" text-anchor="middle">CVEs, KEV/EPSS, Patches &amp; ACLs</text><rect x="510" y="128" width="215" height="72" rx="8" fill="#1e293b" stroke="#fbbf24"/><text x="617" y="150" fill="#fef3c7" font-size="12" font-weight="bold" text-anchor="middle">Legal / DPO / Regulators</text><text x="617" y="172" fill="#cbd5e1" font-size="11" text-anchor="middle">72h GDPR / 4d SEC / Custody Hashes</text></svg>',
      textEquivalent: [
        'Timeline Segment T0 -> T1 (MTTD / Pre-Alert Dwell Time): Elapsed time from adversary initial compromise (T0) to SIEM/EDR alert detection (T1).',
        'Timeline Segment T1 -> T2 (MTTA): Elapsed queue time from alert generation (T1) until analyst or SOAR acknowledgment (T2).',
        'Timeline Segment T1 -> T3 (MTTR): Total response time from detection through containment, eradication, and validated recovery (T3).',
        'Reporting Tracks: Deliver business impact & SLA/Risk-Register trends to the Board, deduplicated patch/ACL steps to Engineering, and evidentiary timelines + statutory notices (72h GDPR / 4d SEC) via Legal/DPO.',
      ],
    },
  ];

  const diagrams = specs.map((d) => {
    const ch = chapters[d.chapterIdx];
    return {
      id: d.id,
      chapterId: ch.id,
      domainId: ch.domainId,
      title: d.title,
      caption: d.caption,
      svgMarkup: d.svgMarkup,
      textEquivalent: d.textEquivalent,
      originalDiagram: true,
      essentialVisual: false,
      accessibilityFallback: 'ordered-text-equivalent',
      references: chapterReferences(d.chapterIdx + 1),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const diagramPlacements = specs.map((d, idx) => {
    const ch = chapters[d.chapterIdx];
    return {
      id: `cysa-diagram-placement-0${idx + 1}`,
      diagramId: d.id,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      position: 'after-intro',
    };
  });

  return { diagrams, diagramPlacements };
}

module.exports = { CYSA_CHAPTER_SPECS, buildCysaDiagrams };
