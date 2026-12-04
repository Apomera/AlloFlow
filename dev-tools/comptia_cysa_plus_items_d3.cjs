#!/usr/bin/env node
'use strict';

// CompTIA CySA+ (CS0-003) Domain 3: Incident Response & Management — 60 Original Scenario Items
// Topics: CYSA3.1 (12), CYSA3.2 (12), CYSA3.3 (12), CYSA3.4 (12), CYSA3.5 (12) = 60 items.

const S4 = 'cysa-skill-containment-dfir';

const CYSA_ITEMS_D3 = [
  // ================= CYSA3.1 (12 items) =================
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'List the seven sequential stages of the Lockheed Martin Cyber Kill Chain in exact chronological order.',
    answer: 'Reconnaissance, Weaponization, Delivery, Exploitation, Installation, C2, Actions on Objectives.',
    distractors: [
      'Preparation, Detection, Analysis, Containment, Eradication, Recovery, and Post-Incident Review.',
      'Delivery, Reconnaissance, Exploitation, Weaponization, Lateral Movement, Persistence, and Impact.',
      'Identification, Protection, Detection, Response, Recovery, Governance, and Supply-Chain Audit.',
    ],
    rationale: 'Lockheed Martin\'s Cyber Kill Chain models perimeter intrusions across seven linear stages: `Reconnaissance -> Weaponization -> Delivery -> Exploitation -> Installation -> Command & Control (C2) -> Actions on Objectives`.',
    wrongReasons: [
      'Preparation through Post-Incident Review describe the NIST SP 800-61 incident response lifecycle rather than the Cyber Kill Chain.',
      'Weaponization and Reconnaissance must precede Delivery, and Lateral Movement/Impact are MITRE ATT&CK tactics.',
      'Identify, Protect, Detect, Respond, Recover, and Govern are the six functions of NIST CSF 2.0.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A threat actor embeds a malicious VBA macro inside a quarterly bonus `.xlsm` spreadsheet on their own build laptop BEFORE emailing it to HR staff. Which Cyber Kill Chain stage does crafting that weaponized `.xlsm` lure represent?',
    answer: 'Weaponization (coupling an exploit or macro trigger with a backdoor payload).',
    distractors: [
      'Delivery (transmitting the spearphishing email across corporate SMTP gateways).',
      'Exploitation (executing VBA macro code inside the victim\'s Excel process).',
      'Installation (writing a persistent Registry Run key onto the victim\'s SSD).',
    ],
    rationale: 'Coupling an exploit or macro trigger with a remote-access payload into a deliverable artifact (`.xlsm`, `.pdf`, `.iso`) on attacker infrastructure is **Weaponization** (Stage 2), occurring prior to **Delivery** (Stage 3).',
    wrongReasons: [
      'Delivery begins only when the crafted lure is transmitted toward the target via email, web, or USB.',
      'Exploitation triggers on the victim host only after the lure arrives and runs.',
      'Installation establishes local persistence on the victim endpoint after initial code execution.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Windows Security Event Logs across eight application servers show rapid `Event ID 4624` (`Logon Type 3`, `AuthenticationPackageName: NTLM`, `KeyLength: 0`) from workstation `10.14.2.55` without any prior Kerberos `4768/4769` tickets, followed by `Event ID 7045` (`PSEXESVC`). Which attack is occurring?',
    answer: 'Pass-the-Hash (`T1550.002`) lateral movement executing remote SMB services.',
    distractors: [
      'Interactive physical console logins (`Logon Type 2`) at server rack KVMs.',
      'Remote Desktop Protocol GUI sessions (`Logon Type 10`) using smartcards.',
      'Kerberos Golden Ticket authentication (`AES-256`) issued by a Domain Controller.',
    ],
    rationale: 'Authenticating over the network (`Logon Type 3`) via raw `NTLM` (no Kerberos TGT/TGS) and installing `PSEXESVC` (`Event ID 7045`) across multiple servers is the classic signature of **Pass-the-Hash** lateral movement (`Impacket psexec.py` / `CrackMapExec`).',
    wrongReasons: [
      'physical rack keyboard logins record `Logon Type 2` rather than `Logon Type 3` over SMB.',
      'interactive RDP GUI logins record `Logon Type 10` (`RemoteInteractive`) rather than `Logon Type 3`.',
      'Kerberos Golden Tickets authenticate via `Kerberos` package rather than `NTLM` challenge-response.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Contrast Windows Security `Event ID 4624` **Logon Type 2**, **Logon Type 3**, **Logon Type 7**, and **Logon Type 10** during incident timeline reconstruction.',
    answer: 'Type 2 = Local Console; Type 3 = Network SMB/RPC; Type 7 = Unlock; Type 10 = RDP RemoteInteractive.',
    distractors: [
      'Type 2 = Network SMB; Type 3 = RDP GUI; Type 7 = Scheduled Task; Type 10 = Local Console.',
      'Type 2 = Cleartext HTTP; Type 3 = SSH Key; Type 7 = BIOS Boot; Type 10 = Anonymous FTP.',
      'Type 2 = Kerberos Only; Type 3 = Failed Password; Type 7 = Account Deleted; Type 10 = Log Wiped.',
    ],
    rationale: 'In Windows `Event ID 4624`, `Type 2` is local interactive keyboard logon, `Type 3` is network logon (`SMB`, `WMI`, `WinRM`), `Type 7` is workstation screensaver unlock, and `Type 10` (`RemoteInteractive`) is graphical RDP/Terminal Services.',
    wrongReasons: [
      'Scheduled Tasks log as `Type 4` (`Batch`), while `Type 2` is local console and `Type 3` is network.',
      'Windows Logon Types classify OS session mechanics rather than SSH, BIOS, or FTP daemons.',
      'failed passwords generate `Event ID 4625`, account deletions `4726`, and log wipes `1102`.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An attacker compromises jump host `10.1.5.20` (`NIC 1` reachable from DMZ; `NIC 2` on restricted DB subnet `172.16.90.0/24`) and runs `ssh -N -L 0.0.0.0:15432:172.16.90.10:5432 operator@127.0.0.1` (or `netsh interface portproxy`). What post-exploitation technique does this establish?',
    answer: 'Internal port-forwarding / network pivoting (`T1090.001`) relaying traffic into an isolated subnet.',
    distractors: [
      'External DNS cache poisoning redirecting public recursive resolvers.',
      'Hardware UEFI firmware downgrading on `172.16.90.10` over Layer 1.',
      'Cryptographic ransomware key escrow inside Active Directory.',
    ],
    rationale: 'Binding a port forwarder (`ssh -L`/`-D` SOCKS proxy, `chisel`, `ligolo-ng`, or native `netsh interface portproxy`) on a dual-homed jump host relays attacker packets across firewall segmentation boundaries into non-routable internal VLANs (**network pivoting**).',
    wrongReasons: [
      'local TCP port-forwarding proxies do not poison external recursive DNS caches.',
      'TCP port relays forward Layer 4 streams and never flash remote UEFI SPI chips directly.',
      'port forwarding proxies TCP sockets rather than storing encryption keys in Active Directory.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Before exfiltrating `85 GB` of CAD blueprints, an intruder compresses them into encrypted `1 GB` RAR chunks inside `C:\\Windows\\Temp\\perf_logs\\` (`rar.exe a -hpSecret -v1g`). Under MITRE ATT&CK, what tactic describes gathering and compressing files into a central local directory prior to upload?',
    answer: 'Collection — Archive Collected Data / Data Staged (`T1560.001` / `T1074.001`).',
    distractors: [
      'Initial Access — Exploit Public-Facing Application (`T1190`).',
      'Privilege Escalation — Abuse Elevation Control Mechanism (`T1548`).',
      'Reconnaissance — Gather Victim Identity Information (`T1589`).',
    ],
    rationale: 'Aggregating target files into a hidden local or network staging folder (`T1074`) and splitting/encrypting archives with utilities like `rar.exe` or `7z.exe` (`T1560.001`) belong to the **Collection** tactic immediately preceding **Exfiltration**.',
    wrongReasons: [
      '`T1190` occurs at perimeter entry long before internal CAD discovery and archiving.',
      '`rar.exe` password-archiving stages stolen files rather than escalating OS token privileges.',
      'external pre-attack OSINT (`T1589`) happens outside the victim network before breach.',
    ],
    verify: () => Math.ceil(85 / 1) === 85,
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Why do SOC analysts prefer **MITRE ATT&CK** over the classic 7-stage **Cyber Kill Chain** when investigating post-compromise Active Directory lateral movement, credential dumping, and cloud persistence?',
    answer: 'ATT&CK models granular, non-linear post-exploitation tactics and sub-techniques missed by the Kill Chain\'s coarse final stages.',
    distractors: [
      'The Cyber Kill Chain contains 450 cloud sub-techniques whereas ATT&CK has only 3.',
      'MITRE ATT&CK automatically blocks packets inline without a firewall or EDR.',
      'The Cyber Kill Chain applies exclusively to physical lock-picking engagements.',
    ],
    rationale: 'The Cyber Kill Chain compresses everything after initial foothold into just `Installation -> C2 -> Actions on Objectives`, whereas **MITRE ATT&CK** provides a non-linear matrix of 14 tactics and hundreds of concrete techniques (`Credential Access`, `Discovery`, `Lateral Movement`, `Defense Evasion`) directly mappable to SIEM/EDR logs.',
    wrongReasons: [
      'ATT&CK provides the granular multi-hundred sub-technique taxonomy, whereas the Kill Chain has 7 high-level phases.',
      'ATT&CK is a knowledge framework used to design/measure detections rather than an inline packet-blocking appliance.',
      'the Cyber Kill Chain was designed specifically for network cyber intrusions, not physical lock-picking.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Defender telemetry detects `vssadmin.exe delete shadows /all /quiet`, `wbadmin delete catalog -quiet`, and `bcdedit /set {default} recoveryenabled No` running in rapid succession on twelve servers! What imminent attack stage do these three commands telegraph?',
    answer: 'Inhibit System Recovery (`T1490`) seconds before ransomware payload encryption (`T1486`).',
    distractors: [
      'Routine Windows Disk Cleanup freeing temporary browser cache files.',
      'Passive LDAP enumeration mapping organizational department charts.',
      'Authorized Microsoft Exchange database circular log truncation.',
    ],
    rationale: 'Wiping Volume Shadow Copies (`vssadmin`), backup catalogs (`wbadmin`), and Windows Recovery boot repair (`bcdedit`) is the unmistakable **Inhibit System Recovery (`T1490`)** precursor executed right before ransomware encrypts volumes—demanding instant automated EDR host isolation!',
    wrongReasons: [
      'Windows `cleanmgr.exe` never runs `bcdedit recoveryenabled No` or wipes all shadow copies quietly.',
      'LDAP directory queries never delete local NTFS Volume Shadow Copies.',
      'Exchange log truncation runs inside `store.exe`/`MSExchangeIS` without invoking `vssadmin delete shadows /all`.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Instead of forging a domain-wide `krbtgt` Golden Ticket, an attacker cracks the NTLM hash of a single SQL Server service account (`MSSQLSvc/db01.corp:1433`) and forges custom Kerberos TGS tickets **solely** for `db01.corp` without touching any Domain Controller (`no 4769 logged on DCs`!). What is this stealthy persistence technique?',
    answer: 'Kerberos Silver Ticket forgery (`T1558.002`).',
    distractors: [
      'Kerberos AS-REP Roasting (`T1558.004`) against Domain Controllers.',
      'Password Spraying (`T1110.003`) against external OWA.',
      'ARP Spoofing (`T1557.002`) on the guest wireless VLAN.',
    ],
    rationale: 'A **Silver Ticket (`T1558.002`)** signs a forged Service Ticket (`TGS`) using a specific server/service account\'s NTLM/AES key rather than `krbtgt`—granting stealthy admin access to *that target service* (`CIFS`, `HOST`, `MSSQLSvc`) while completely bypassing Domain Controller `4769` TGS validation!',
    wrongReasons: [
      'AS-REP Roasting queries the Domain Controller KDC (`Event ID 4768`) for accounts lacking pre-auth.',
      'password spraying submits failed logins against authentication portals rather than forging offline TGS tickets.',
      'ARP spoofing intercepts Layer 2 Ethernet frames rather than forging Kerberos service tickets.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'On a domain workstation, EDR alerts on `wmic /node:"10.20.8.14" process call create "powershell.exe -enc ..."` (`TCP 135` RPC endpoint mapper + dynamic high ports `49152–65535`). On target `10.20.8.14`, which parent process spawns `powershell.exe` in Sysmon Event ID 1?',
    answer: '`WmiPrvSE.exe` (`WMI Provider Host`).',
    distractors: [
      '`winword.exe` (`Microsoft Word`).',
      '`spoolsv.exe` (`Print Spooler`).',
      '`lsass.exe` (`Local Security Authority`).',
    ],
    rationale: 'Remote Windows Management Instrumentation (`WMI`, ATT&CK `T1047`) connects via DCOM/RPC (`TCP 135` + ephemeral RPC ports) or WinRM, causing the remote target\'s **`WmiPrvSE.exe`** daemon (`C:\\Windows\\System32\\wbem\\WmiPrvSE.exe`) to spawn the attacker\'s child command!',
    wrongReasons: [
      '`winword.exe` spawns child processes during local Office macro lures rather than remote `wmic /node:` calls.',
      '`spoolsv.exe` spawns children only during PrintNightmare/spooler exploits, not standard WMI `process call create`.',
      '`lsass.exe` handles authentication tokens and does not execute WMI `Win32_Process.Create` calls.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'An attacker uses `WinRM` (`Enter-PSSession` / `Invoke-Command` over **TCP `5985` HTTP** or **`5986` HTTPS**) to execute lateral commands on remote Windows servers. Which process appears as the parent of commands executed inside a remote PowerShell remoting session?',
    answer: '`wsmprovhost.exe` (`Windows Remote Management Provider Host`).',
    distractors: [
      '`notepad.exe` (`Windows Notepad`).',
      '`mspaint.exe` (`Microsoft Paint`).',
      '`taskmgr.exe` (`Windows Task Manager`).',
    ],
    rationale: 'Inbound PowerShell Remoting / WinRM (`TCP 5985/5986`, ATT&CK `T1021.006`) instantiates **`wsmprovhost.exe`** on the destination server as the parent host process for commands run inside the remote session.',
    wrongReasons: [
      '`notepad.exe` is an interactive text editor (unless targeted by process injection) rather than the WinRM host.',
      '`mspaint.exe` is a desktop graphics utility unrelated to WinRM.',
      '`taskmgr.exe` is interactive Task Manager rather than WS-Management remoting.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.1', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A software vendor\'s official build pipeline is compromised so a digitally signed routine update (`v2026.4.1`) distributed from the vendor\'s legitimate CDN contains a dormant backdoor installed by `14,000` downstream enterprises. How does MITRE ATT&CK classify this Initial Access vector?',
    answer: 'Supply Chain Compromise (`T1195.002` Compromise Software Supply Chain).',
    distractors: [
      'Drive-by Compromise via unpatched home router UPnP (`T1189`).',
      'Hardware Additions via rogue USB Rubber Ducky (`T1200`).',
      'Brute Force Password Guessing on port 22 (`T1110.001`).',
    ],
    rationale: 'Trojanizing upstream vendor build infrastructure so downstream customers install a validly signed backdoored software update (as in SolarWinds SUNBURST or 3CX) is textbook **Software Supply Chain Compromise (`T1195.002`)**.',
    wrongReasons: [
      'drive-by compromises exploit a victim\'s browser visiting a booby-trapped site rather than poisoning signed vendor updates.',
      '`T1200` requires physically plugging rogue hardware into target premises.',
      'SSH password brute-forcing attacks exposed ports rather than trojanizing vendor update channels.',
    ],
  },

  // ================= CYSA3.2 (12 items) =================
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What are the four official lifecycle phases defined in **NIST SP 800-61 Rev. 2** (*Computer Security Incident Handling Guide*)?',
    answer: '1. Preparation; 2. Detection and Analysis; 3. Containment, Eradication, and Recovery; 4. Post-Incident Activity.',
    distractors: [
      '1. Reconnaissance; 2. Exploitation; 3. Lateral Movement; 4. Exfiltration.',
      '1. Plan; 2. Code; 3. Build; 4. Deploy.',
      '1. Avoidance; 2. Transfer; 3. Acceptance; 4. Deterrence.',
    ],
    rationale: 'NIST SP 800-61 Rev. 2 establishes four interconnected cyclical phases: **Preparation**, **Detection and Analysis**, **Containment, Eradication, and Recovery**, and **Post-Incident Activity** (feeding lessons learned back into Preparation).',
    wrongReasons: [
      'Reconnaissance through Exfiltration describe adversary attack stages rather than defensive IR phases.',
      'Plan, Code, Build, Deploy describe DevOps software release stages.',
      'Avoidance, Transfer, Acceptance, Mitigation are risk-treatment options rather than NIST 800-61 phases.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'At `10:14Z`, EDR detects an active memory-only Cobalt Strike beacon and credential harvester on finance server `FIN-APP-02`. Which immediate containment step halts lateral movement and C2 **without** destroying volatile RAM evidence?',
    answer: 'Activate EDR host network isolation (quarantining NIC traffic except to the EDR console) while keeping `FIN-APP-02` powered ON.',
    distractors: [
      'Unplug both redundant PSU power cords from the back of `FIN-APP-02` immediately.',
      'Boot `FIN-APP-02` into PXE network wipe and reimage Windows Server 2022.',
      'Leave `FIN-APP-02` unisolated on the production LAN for two weeks without monitoring.',
    ],
    rationale: '**EDR network quarantine** severs East-West SMB/RDP and outbound C2 sockets instantaneously while preserving running processes, injected RWX memory buffers, and cached keys in RAM for volatile forensic acquisition.',
    wrongReasons: [
      'pulling power immediately wipes volatile DRAM, destroying fileless Cobalt Strike configs and C2 indicators.',
      'reimaging destroys both RAM and disk evidence before scoping which domain accounts were stolen.',
      'leaving an active C2 foothold uncontained on a finance server invites immediate ransomware or wire fraud.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During a stealthy APT investigation, a junior analyst wants to immediately block one spotted C2 IP (`198.51.100.40`) on the perimeter firewall and reset one user\'s password within 5 minutes—before checking which other hosts beacon to `198.51.100.40` or whether the actor holds `Domain Admin`. What operational risk does premature piecemeal action create?',
    answer: 'Tipping off the adversary so they activate dormant backup C2 channels, burn persistence, or detonate destructive payloads.',
    distractors: [
      'Firewall IP blocks corrupt NTP stratum clock accuracy across internal switches.',
      'Resetting one user password deletes 90 days of SIEM historical logs.',
      'Blocking external IPs violates RFC 1918 private addressing rules.',
    ],
    rationale: 'Against human-operated APTs, uncoordinated single-host blocks ("whack-a-mole") alert the operator that the SOC is watching—prompting them to rotate infrastructure across remaining unmapped footholds; responders use short-term passive scoping/sinkholing to map the **full blast radius** before executing **simultaneous coordinated containment & eviction** (unless active encryption/exfil requires instant isolation!).',
    wrongReasons: [
      'blocking an attacker C2 IP has zero impact on internal NTP time servers.',
      'AD password resets generate Event ID 4724 and never delete SIEM logs.',
      '`198.51.100.40` is an external IPv4 address unrelated to RFC 1918 rules.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Which artifacts belong in NIST SP 800-61 **Phase 1 (Preparation)** BEFORE any security incident occurs?',
    answer: 'Approved IR playbooks, 24x7 contact/RACI call trees, pre-staged out-of-band comms, forensic jump-kits, and tabletop exercises.',
    distractors: [
      'Rebuilding compromised production domain controllers after ransomware hits.',
      'Drafting the final root-cause executive summary for a completed breach.',
      'Running Volatility `malfind` against a live compromised web server\'s RAM.',
    ],
    rationale: '**Preparation** builds institutional readiness prior to compromise: IR charters, escalation RACI matrices, encrypted out-of-band channels, hardware write-blockers/forensic toolkits, synchronized central SIEM/EDR logging, cloud snapshot IAM roles, and regular tabletop/purple-team exercises.',
    wrongReasons: [
      'rebuilding compromised DCs occurs in Phase 3 (Eradication & Recovery).',
      'post-incident executive RCA summaries occur in Phase 4 (Post-Incident Activity).',
      'live Volatility memory triage on a suspect host occurs in Phase 2/3 (Detection, Analysis & Containment).',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Distinguish **Short-Term Containment** from **Long-Term Containment** in NIST SP 800-61 when a critical production ERP server is compromised but requires 48 hours of forensic analysis and golden-image rebuild.',
    answer: 'Short-term isolates the infected node immediately (switch VLAN / EDR quarantine); long-term applies temporary firewall/WAF rules or fails over to a clean patched standby so business continues while forensics finishes.',
    distractors: [
      'Short-term waits thirty days to observe; long-term unplugs the entire datacenter.',
      'Short-term deletes all forensic images; long-term posts raw logs to social media.',
      'Short-term and long-term both skip containment and jump straight to lessons learned.',
    ],
    rationale: '**Short-term containment** stops bleeding in minutes (port shutdown, VLAN quarantine, EDR isolation); **long-term containment** sustains safe business operations (standing up a clean patched failover node or tight temporary IPS/ACL wrappers) while the original infected machine stays quarantined for deep forensics and clean rebuild.',
    wrongReasons: [
      'waiting 30 days allows total compromise, and unplugging the whole datacenter causes unnecessary self-inflicted DoS.',
      'destroying evidence and leaking logs violate every forensic and legal rule.',
      'skipping containment leaves active attackers modifying systems during recovery.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'At `02:00Z`, four separate alerts hit the SOC queue simultaneously:\n1. Blocked port scan on exterior firewall (`dropped`)\n2. Adware PUP quarantined on an intern laptop (`cleaned`)\n3. Active `vssadmin delete shadows` + SMB encryption burst on primary EHR hospital file cluster\n4. Expired TLS cert on an internal dev wiki\nWhich incident takes **Severity 1 (Critical)** immediate all-hands escalation, and why?',
    answer: 'Alert #3 — active functional impact (`ransomware`) + critical life-safety/ePHI asset criticality + uncontained spread.',
    distractors: [
      'Alert #1 — external port scans occur at highest packet rates.',
      'Alert #4 — expired dev TLS certificates carry CVSS `10.0` scores.',
      'Alert #2 — quarantined adware requires immediate CEO notification.',
    ],
    rationale: 'NIST SP 800-61 incident prioritization weighs **Functional Impact** (active encryption halting patient care), **Information Impact** (HIPAA ePHI integrity/confidentiality), and **Recoverability** (multi-host lateral spread), making Alert #3 an unequivocal **Sev-1 Critical** emergency.',
    wrongReasons: [
      'dropped perimeter scans represent routine background internet noise with zero functional impact.',
      'an internal dev wiki expired cert has negligible operational or security impact.',
      'an already-quarantined adware PUP on an intern PC is a low-severity routine hygiene ticket.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'An AWS EC2 production instance (`i-09ab12cd`) in `vpc-prod` is confirmed compromised with an outbound C2 shell. Which **cloud-native containment + forensic preservation** sequence follows AWS / NIST best practices?',
    answer: 'Enable termination protection, swap its Security Group to an **isolation SG** (zero ingress/egress except forensics), snapshot EBS volumes, and capture volatile memory via SSM before terminating.',
    distractors: [
      'Run `aws ec2 terminate-instances` immediately with `DeleteOnTermination=true` on all EBS volumes.',
      'Move `i-09ab12cd` into a public subnet with `0.0.0.0/0` inbound so analysts can Telnet in.',
      'Delete the entire `vpc-prod` AWS account before taking any EBS or CloudTrail snapshots.',
    ],
    rationale: 'Terminating an EC2 instance immediately wipes RAM and (when `DeleteOnTermination=true`) destroys root EBS disk evidence! Enabling **Termination Protection**, attaching a zero-egress/ingress **Quarantine Security Group** (+ NACL), triggering memory capture + **EBS snapshots** shared to an isolated Forensic AWS Account preserves full cloud evidence safely.',
    wrongReasons: [
      'instant termination with `DeleteOnTermination` permanently destroys both memory and disk forensic evidence.',
      'exposing a compromised instance to `0.0.0.0/0` over Telnet hands external attackers open access.',
      'deleting the production AWS account causes catastrophic business destruction and wipes unarchived evidence.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'What network containment technique reconfigures internal recursive DNS resolvers to return the IP address of a controlled **internal forensic listener (`10.99.99.10`)** whenever any endpoint queries `bad-c2-domain.org`?',
    answer: 'DNS Sinkholing (severing external C2 while enumerating every infected internal client IP).',
    distractors: [
      'ARP Gratuitous Broadcast Flooding.',
      'BGP Anycast SSL Offloading.',
      'SMTP Greylisting Delay.',
    ],
    rationale: '**DNS Sinkholing** (`RPZ` — Response Policy Zones) serves two simultaneous IR goals: it blocks infected hosts from reaching the attacker\'s real C2 server AND causes every compromised machine on the LAN (even ones missing EDR!) to connect directly to `10.99.99.10`, revealing the complete list of infected internal IPs.',
    wrongReasons: [
      'gratuitous ARP operates only on a single Layer 2 broadcast domain rather than enterprise-wide DNS resolution.',
      'BGP Anycast distributes legitimate CDN traffic rather than trapping internal malware C2 domains.',
      'SMTP greylisting temporarily defers unknown inbound mail senders.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'What is the primary purpose of running quarterly **Incident Response Tabletop Exercises (`TTXs`)** with SOC, IT Ops, Legal, PR, and Executive stakeholders?',
    answer: 'Validate IR playbooks, RACI decision handoffs, communication gaps, and legal escalation workflows in a zero-downtime discussion scenario.',
    distractors: [
      'Stress-test live production database failover by pulling power cords unannounced.',
      'Exploit zero-day kernel bugs on customer laptops without authorization.',
      'Replace the need for automated backups and SIEM log collection.',
    ],
    rationale: 'A **Tabletop Exercise (`TTX`)** walks cross-functional leaders through a realistic simulated crisis (e.g., ransomware + exfiltration + extortion note) around a table—uncovering ambiguous authority (`who approves taking ERP offline?`), missing vendor contacts, and communication bottlenecks safely before a real emergency.',
    wrongReasons: [
      'pulling live production power cords is chaos/failover testing rather than a discussion-based tabletop exercise.',
      'tabletop exercises involve zero live exploitation.',
      'tabletops validate human/process readiness and never replace technical backups or SIEM telemetry.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During an suspected **insider-threat** investigation involving a senior systems engineer exfiltrating proprietary source code, why must the SOC coordinate strictly with **Legal Counsel and Human Resources** BEFORE locking the engineer\'s account or seizing their laptop?',
    answer: 'Preserve employment-law admissibility, issue a formal Legal Hold, and coordinate simultaneous badge + credential + remote-wipe revocation safely.',
    distractors: [
      'Give HR time to warn the suspected insider forty-eight hours in advance.',
      'Allow the SOC analyst to interrogate the employee privately in the parking lot.',
      'Ensure the insider has time to run `cipher /w` disk wiping before laptop collection.',
    ],
    rationale: 'Insider cases carry high sabotage/dead-man-switch risk and strict labor/privacy/evidentiary rules; coordinating covertly with **Legal + HR + Physical Security** ensures a Legal Hold is active, covert forensic logs are preserved, and account/VPN/token/badge revocation happens at the exact moment HR/Legal meets the employee.',
    wrongReasons: [
      'tipping off a privileged insider 48 hours early invites logic-bomb sabotage or evidence destruction.',
      'SOC analysts never conduct solo employee interrogations—HR and Legal lead personnel interviews.',
      'allowing disk wiping destroys admissible intellectual-property theft evidence.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'A distributed Volumetric UDP Amplification DDoS (`420 Gbps` NTP/Memcached reflection) saturates the company\'s `10 Gbps` ISP circuit completely before packets even reach the on-premises firewall! Why does tuning on-premises firewall rules fail here, and what mitigates it?',
    answer: 'The 10 Gbps WAN pipe is already saturated upstream; engage upstream ISP `BGP RTBH / Flowspec` or cloud Anycast DDoS scrubbing (`Cloudflare / AWS Shield Advanced`).',
    distractors: [
      'Add a `DENY UDP ANY ANY` rule at line 1 of the on-premises firewall behind the saturated 10G link.',
      'Reboot internal Active Directory Domain Controllers every fifteen minutes.',
      'Switch internal employee workstations from IPv4 to IPv6 link-local.',
    ],
    rationale: 'When `420 Gbps` of reflected UDP floods a `10 Gbps` WAN circuit, `97.6%` of packets drop inside the ISP router queue *before* reaching the customer\'s perimeter firewall! Volumetric pipe saturation can only be absorbed **upstream** via Anycast DDoS scrubbing centers or ISP BGP Flowspec / Remote Triggered Black Hole (`RTBH`).',
    wrongReasons: [
      'dropping packets at the on-premises firewall cannot unsaturate the already-full 10 Gbps WAN circuit.',
      'rebooting internal Domain Controllers does nothing to absorb external 420 Gbps WAN floods.',
      'internal LAN IPv6 addressing does not expand public internet WAN circuit capacity.',
    ],
    verify: () => ((420 - 10) / 420) > 0.97,
  },
  {
    chapter: 3, topicId: 'CYSA3.2', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Cyber Incident Command (`ICS` roles), why should a dedicated **Incident Commander (`IC`)** coordinate strategy, tasking, and executive updates during a major breach instead of having the hands-on keyboard Volatility/SIEM analysts answer executive phone calls every five minutes?',
    answer: 'Protects deep technical responder focus from context-switching while maintaining a single authoritative command timeline and decision log.',
    distractors: [
      'Incident Commanders write custom kernel debuggers while Tier-1 analysts brief the media.',
      'Separating IC from keyboard analysts doubles MTTD intentionally.',
      'NIST SP 800-61 forbids technical analysts from viewing SIEM dashboards.',
    ],
    rationale: 'Executive interruptions shatter complex forensic concentration and produce conflicting ad-hoc status rumors; a designated **Incident Commander** (supported by a Scribe/Comms lead) owns cross-team orchestration, SLA checkpoints, and leadership briefings while keyboard responders hunt and contain uninterrupted.',
    wrongReasons: [
      'neither Tier-1 analysts nor ICs brief external media unvetted—Corporate Comms + Legal handle media.',
      'structured Incident Command *reduces* MTTR and coordination chaos rather than increasing MTTD.',
      'technical analysts work directly in SIEM/EDR consoles while the IC manages incident orchestration.',
    ],
  },

  // ================= CYSA3.3 (12 items) =================
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Order the following five digital evidence sources from **MOST volatile (collect first)** to **LEAST volatile (collect last)** per IETF **RFC 3227**:\n`(A)` Archival offsite backups, `(B)` System RAM & live TCP/ARP tables, `(C)` CPU registers & L1/L2 cache, `(D)` Local NVMe SSD filesystem, `(E)` Remote central SIEM logs.',
    answer: '`(C)` CPU registers/cache -> `(B)` RAM & live network state -> `(D)` Local NVMe disk -> `(E)` Remote logs -> `(A)` Offsite backups.',
    distractors: [
      '`(A)` Offsite backups -> `(E)` Remote logs -> `(D)` Local NVMe disk -> `(B)` RAM -> `(C)` CPU registers.',
      '`(D)` Local NVMe disk -> `(B)` RAM -> `(C)` CPU registers -> `(A)` Backups -> `(E)` Remote logs.',
      '`(E)` Remote logs -> `(C)` CPU registers -> `(A)` Backups -> `(D)` Local NVMe disk -> `(B)` RAM.',
    ],
    rationale: 'RFC 3227 mandates capturing evidence in descending order of volatility: nanosecond **CPU registers/cache (`C`)** -> volatile **DRAM, routing/ARP/socket/process tables (`B`)** -> **local swap/disk (`D`)** -> **remote logging servers (`E`)** -> **archival media (`A`)**.',
    wrongReasons: [
      'this lists artifacts in exact reverse order (least volatile to most volatile), letting RAM/socket evidence expire.',
      'imaging local NVMe before dumping RAM alters memory pages and risks losing live processes if power drops.',
      'leaving RAM until last violates volatile-first forensic collection.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'When acquiring a forensic image of a suspect SATA/NVMe drive removed from a powered-off workstation, which hardware device MUST sit between the suspect drive and the forensic workstation—and how is mathematical bit-for-bit integrity proven?',
    answer: 'A **hardware write-blocker**, verified by matching **SHA-256** cryptographic hashes of the source drive and forensic image.',
    distractors: [
      'A standard USB-C hub mounting the drive read-write in Windows Explorer with `CRC16`.',
      'A magnetic degausser coil verifying sector parity before copying files.',
      'An `robocopy /MIR` folder backup onto an unhashed FAT32 thumb drive.',
    ],
    rationale: 'Mounting a drive without a **write-blocker** lets the host OS update journal/mount/access timestamps (`contaminating evidence!`); acquiring a raw/`E01` bit-stream through a hardware write-blocker and proving `SHA-256(source) === SHA-256(image)` establishes courtroom-grade integrity—after which analysts inspect only a secondary working clone.',
    wrongReasons: [
      'Windows read-write automounting modifies NTFS `$LogFile`/timestamps immediately, breaking hash parity.',
      'degaussing erases magnetic storage permanently!',
      'file-level `robocopy` skips unallocated clusters/slack space and alters target metadata.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why must forensic investigators acquire a **bit-stream (sector-by-sector) image** (`dd`, `dcfldd`, `FTK Imager`) rather than a logical file/archive copy (`.zip` / `tar`) when investigating deleted malware and hidden data?',
    answer: 'Bit-stream images capture unallocated disk space, file slack space, deleted `$MFT` records, and hidden partitions skipped by logical copies.',
    distractors: [
      'Logical `.zip` archives capture live CPU L1 cache registers whereas `dd` cannot.',
      'Bit-stream images are 99% smaller than logical `.tar.gz` copies.',
      'Logical `tar` copies automatically decrypt FileVault/BitLocker without keys.',
    ],
    rationale: 'When an attacker deletes a dropper or clears files, the OS merely marks those `$MFT`/inode entries free while raw bytes remain in **unallocated clusters** and **slack space**; logical file copies read only active allocated files, whereas a **bit-stream clone** preserves every physical sector (`0` to `max LBA`).',
    wrongReasons: [
      'neither logical disk archives nor `dd` disk images capture CPU registers (RAM/live tools do).',
      'bit-stream images copy every sector including unallocated blocks, making them *larger* than logical file copies.',
      'neither `tar` nor `dd` breaks AES-XTS full-disk encryption without the recovery key/VMK.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Defense counsel in an insider-fraud trial challenges whether a seized SSD could have been swapped or tampered with during the three weeks between seizure in Chicago and forensic lab analysis in Dallas. Which contemporaneous forensic document directly refutes this challenge?',
    answer: 'An unbroken **Chain of Custody** log recording every custodian signature, date/time, sealed bag tag, vault location, transfer purpose, and verified SHA-256 hash.',
    distractors: [
      'An unsigned Slack thread reconstructed from memory six months later.',
      'A generic corporate Acceptable Use Policy (`AUP`) handbook.',
      'A Nessus network vulnerability scan PDF of the Dallas office.',
    ],
    rationale: '**Chain of Custody** provides chronological, signed, tamper-evident documentation accounting for every single person, storage locker, transit handoff, timestamp, and cryptographic hash verification from initial seizure to courtroom presentation.',
    wrongReasons: [
      'post-hoc unsigned chat recollections fail evidentiary foundation and authenticity standards.',
      'an AUP establishes employee policy notice, not physical custody continuity of a seized SSD.',
      'lab vulnerability scans do not track custody transfers of physical evidence.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'General Counsel notifies the SOC that a terminated executive has filed suit and is suspected of trade-secret misappropriation. Corporate Microsoft 365 and SIEM retention normally auto-purges deleted mail and logs after `30 days`. What action must be executed IMMEDIATELY?',
    answer: 'Place all relevant mailboxes, cloud drives, endpoints, and log archives under a formal **Legal Hold (`Litigation Hold`)** suspending automated deletion.',
    distractors: [
      'Shorten retention from 30 days down to 24 hours to reduce e-discovery volume.',
      'Run NIST SP 800-88 Purge sanitization on the executive\'s returned laptop.',
      'Overwrite the executive\'s OneDrive account to reassign the license.',
    ],
    rationale: 'Once litigation or regulatory investigation is reasonably anticipated, destroying or allowing routine auto-purge of relevant evidence constitutes **spoliation of evidence** (carrying severe judicial sanctions); a **Legal Hold** freezes retention purge timers across M365, Slack, backups, and physical hardware immediately.',
    wrongReasons: [
      'accelerating deletion after notice of litigation is textbook unlawful spoliation of evidence.',
      'sanitizing the suspect laptop destroys primary forensic evidence needed by Legal.',
      'reprovisioning/overwriting OneDrive wipes cloud file-access and sharing artifacts.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which tool pair is specifically designed to acquire **live volatile system RAM** (`memory dump`) cleanly on **Windows** versus **Linux** servers prior to shutdown or disk imaging?',
    answer: '`WinPmem` / `DumpIt` (or `Magnet RAM Capture`) on Windows; `LiME` (`Linux Memory Extractor` kernel module) / `AVML` on Linux.',
    distractors: [
      '`Robocopy` on Windows; `rsync` on Linux.',
      '`Nmap` on Windows; `Traceroute` on Linux.',
      '`Sqlmap` on Windows; `Nikto` on Linux.',
    ],
    rationale: 'Standard file-copy utilities cannot read protected physical DRAM pages; **`WinPmem` / `DumpIt`** on Windows and **`LiME` / Microsoft `AVML`** on Linux acquire complete raw/ELF/crashdump physical memory images with minimal memory footprint (`smudge`).',
    wrongReasons: [
      '`robocopy` and `rsync` copy mounted filesystem directories and cannot dump physical RAM.',
      '`nmap` and `traceroute` probe network paths rather than host physical memory.',
      '`sqlmap` and `nikto` are web vulnerability scanners unrelated to memory acquisition.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'A responder arrives at a suspect laptop that is **powered ON and unlocked** with **BitLocker Full-Disk Encryption** active! Why would pulling the battery / powering off the laptop BEFORE imaging be a potentially fatal forensic mistake?',
    answer: 'While running unlocked, both live RAM AND the decrypted logical volume (plus the BitLocker Volume Master Key in RAM) are accessible; powering off locks the drive behind TPM+PIN encryption!',
    distractors: [
      'Powering off a BitLocker laptop causes the NVMe SSD to physically melt.',
      'BitLocker drives are unencrypted when powered off and only encrypt when running.',
      'Live acquisition is forbidden by RFC 3227 on encrypted laptops.',
    ],
    rationale: 'On a live unlocked FDE (`BitLocker` / `FileVault` / `LUKS`) endpoint, **live triage acquisition** captures volatile RAM (including the in-memory `VMK`/`FVEK` decryption keys!) AND logical decrypted disk contents—whereas powering off wipes RAM and seals the raw SSD behind pre-boot PIN/passphrase encryption that may never be cracked.',
    wrongReasons: [
      'powering off causes zero physical thermal damage; the loss is cryptographic lock-down + wiped RAM.',
      'Full-Disk Encryption is ciphertext at rest when powered off and transparently decrypted in memory while unlocked.',
      'forensic standards explicitly require live volatile + logical capture when FDE is active on a running unlocked system.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'After acquiring master forensic image `srv04_master.E01` (`SHA-256: 9f86d08...`) and storing the original drive in the evidence safe, how must the forensic analyst mount and examine the image?',
    answer: 'Generate a working copy of `srv04_master.E01`, verify its SHA-256 matches `9f86d08...`, and analyze the **working copy** read-only.',
    distractors: [
      'Mount the original physical suspect drive read-write to save disk space.',
      'Edit `srv04_master.E01` directly in a hex editor to annotate findings inline.',
      'Delete `srv04_master.E01` as soon as Volatility finishes its first scan.',
    ],
    rationale: 'Golden forensic rule: **never work directly on original media or the sole master image**; analysts verify `SHA-256` on a **working duplicate** so if a tool crashes or mutates a file, the pristine master image can regenerate a verified clone anytime.',
    wrongReasons: [
      'touching original physical evidence read-write destroys admissibility.',
      'modifying bytes inside the master image invalidates its SHA-256 hash.',
      'master forensic images must be retained intact throughout legal/regulatory hold periods.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When responders must rapidly triage `250` domain endpoints in 2 hours without copying `250 * 1 TB = 250 TB` of full bit-stream disk images over the WAN, which targeted forensic collection approach captures `$MFT`, Registry hives, EVTX logs, Prefetch, and Amcache in ~`200 MB` per host?',
    answer: 'Targeted forensic artifact triage collection (`KAPE` / `Velociraptor`) with per-archive SHA-256 hashing.',
    distractors: [
      'Mailing 250 SATA cables via ground freight over three weeks.',
      'Running `format C: /q` remotely across all 250 hosts.',
      'Taking smartphone photos of 250 desktop wallpapers.',
    ],
    rationale: '**KAPE** (*Kroll Artifact Parser and Extractor*) and **Velociraptor** perform surgical volatile/NTFS raw-sector extraction of high-value forensic targets (`$MFT`, `$UsnJrnl`, Registry hives, `EVTX`, `Prefetch`, `Amcache`, `SRUM`) in minutes (~`0.02%` of full disk size), reserving full bit-stream `dd`/`E01` imaging for confirmed patient-zero/criminal hosts.',
    wrongReasons: [
      'three-week ground shipping paralyzes enterprise containment and scoping.',
      'formatting drives destroys both business operations and all evidence.',
      'desktop wallpaper photos contain zero forensic execution or persistence artifacts.',
    ],
    verify: () => (250 * 0.2) / (250 * 1000) < 0.001,
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'In an enterprise mobile BYOD / MDM investigation where a corporate-issued iPhone is suspected of receiving zero-click spyware SMS/iMessage links, which immediate physical handling step prevents remote attacker wipe commands or cellular tower updates from altering the device before lab extraction?',
    answer: 'Place the powered-on iPhone inside an **RF-shielded Faraday bag** (with an isolated USB power bank inside so the battery does not die!).',
    distractors: [
      'Connect the iPhone to public airport Wi-Fi so cloud backups sync.',
      'Perform a Factory Reset (`Erase All Content and Settings`) prior to lab delivery.',
      'Remove the SIM card and connect the phone to corporate wireless.',
    ],
    rationale: 'An **RF-shielded Faraday enclosure** blocks cellular (`5G/LTE`), Wi-Fi, Bluetooth, and UWB signals so remote MDM/iCloud/C2 wipe commands cannot reach the handset—while keeping a clean USB battery pack connected inside prevents iOS from powering off into `Before First Unlock (BFU)` cryptographic lock state!',
    wrongReasons: [
      'connecting to Wi-Fi immediately exposes the handset to remote C2 self-destruct or MDM wipe commands.',
      'factory resetting permanently destroys the hardware-wrapped encryption keys (`effaceable storage`).',
      'removing the SIM while joining Wi-Fi still permits IP-based remote wipe.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why should forensic investigators record **time offset / BIOS RTC skew** (comparing the suspect machine\'s system clock against an authoritative GPS/NTP UTC reference at collection time) right on the acquisition worksheet?',
    answer: 'If the suspect host\'s clock was `14 minutes slow`, every local filesystem/log timestamp must be adjusted by `+14 minutes` to align accurately with network/SIEM UTC timelines!',
    distractors: [
      'BIOS clock drift invalidates SHA-256 cryptographic disk hashes.',
      'CMOS batteries store 64 GB of network packet captures.',
      'Host clock skew automatically disables hardware write-blockers.',
    ],
    rationale: 'Disconnected or tampered machines often drift from real-world UTC; documenting the exact `Host_Clock vs Reference_UTC` delta at seizure time allows the examiner to mathematically align local `$MFT`/EVTX events with external firewall and ISP logs.',
    wrongReasons: [
      '`SHA-256` hashes raw disk sector bytes deterministically regardless of BIOS wall-clock settings.',
      'motherboard coin-cell RTC RAM stores bytes of BIOS config, never gigabytes of PCAPs.',
      'hardware write-blockers operate at the SATA/NVMe/USB bus controller level independent of system clocks.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.3', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'In VMware vSphere / KVM virtualized environments, an incident responder needs both **volatile guest memory** AND **disk state** of a compromised VM without installing any new binary inside the guest OS (which could tip off a kernel rootkit). Which hypervisor-level action captures both cleanly?',
    answer: 'Take a hypervisor **VM Snapshot / Suspend-to-Disk with `"Snapshot the virtual machine\'s memory"` enabled**, then hash and export the `.vmem`/`.vmss` (RAM) and `.vmdk` (disk) files!',
    distractors: [
      'Log into the guest VM via RDP and install Visual Studio to compile a memory dumper.',
      'Issue a hard guest `Reset` before taking a disk-only snapshot.',
      'Delete the VM\'s `.vmdk` descriptor file from the SAN datastore.',
    ],
    rationale: 'Capturing guest state from **outside the guest ring (at the hypervisor layer)** writes exact physical guest RAM into `.vmem`/`.vmss` (directly parseable by Volatility!) and freezes `.vmdk` disk blocks—with **zero** guest-OS footprint or rootkit interference!',
    wrongReasons: [
      'installing giant build tools inside a live suspect VM overwrites gigabytes of RAM and unallocated disk sectors.',
      'issuing a hard `Reset` wipes volatile guest RAM completely before the snapshot runs.',
      'deleting `.vmdk` descriptors corrupts virtual disk access and destroys evidence.',
    ],
  },

  // ================= CYSA3.4 (12 items) =================
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Running Volatility 3 on a Windows RAM dump, `windows.pslist` does **not** show PID `3812`, yet `windows.psscan` discovers an `_EPROCESS` structure for PID `3812` (`svch0st.exe`) actively holding open network sockets in `windows.netscan`! Why did `psscan` catch PID `3812` when `pslist` missed it?',
    answer: 'A kernel rootkit unlinked PID `3812` from the doubly linked `ActiveProcessLinks` list (`DKOM`), whereas `psscan` scans raw physical memory pool tags.',
    distractors: [
      '`pslist` only lists 16-bit MS-DOS processes whereas `psscan` lists 64-bit processes.',
      '`psscan` queries Active Directory over LDAP whereas `pslist` reads the disk `$MFT`.',
      'PID `3812` has not been created yet and is predicted by machine learning.',
    ],
    rationale: '`pslist` walks the kernel\'s doubly linked `ActiveProcessLinks` list (the same list Task Manager uses, which Direct Kernel Object Manipulation — **DKOM** — rootkits unlink to hide while the thread scheduler still runs the process!), whereas `psscan` carves raw physical RAM for `_EPROCESS` pool headers—exposing hidden or recently exited processes!',
    wrongReasons: [
      'both `pslist` and `psscan` parse native 32/64-bit Windows `_EPROCESS` kernel structures.',
      'Volatility operates strictly offline against the captured RAM image without querying AD or `$MFT`.',
      '`psscan` finds concrete `_EPROCESS` structures present in physical memory rather than predicting future PIDs.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Which Volatility plugin specifically hunts for **anonymous `PAGE_EXECUTE_READWRITE` (`RWX`) Virtual Address Descriptors (`VADs`)** containing `MZ` headers or shellcode prologues without a backing `.dll` file on disk (`reflective DLL / process hollowing`)?',
    answer: '`windows.malfind`',
    distractors: [
      '`windows.envars`',
      '`windows.cmdscan`',
      '`windows.svcscan`',
    ],
    rationale: 'Volatility\'s **`malfind`** inspects process VAD trees for private, non-file-backed executable memory segments (especially `PAGE_EXECUTE_READWRITE`) and dumps hex/disassembly headers—pinpointing reflective DLL injection, Cobalt Strike beacons, and hollowed processes.',
    wrongReasons: [
      '`envars` lists process environment variables (`PATH`, `USERNAME`) rather than executable VAD injections.',
      '`cmdscan` recovers command history buffers from `conhost.exe`/`csrss.exe` rather than RWX shellcode segments.',
      '`svcscan` enumerates Service Control Manager (`SCM`) records rather than injected process VADs.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In NTFS `$MFT` forensic examination of `C:\\Windows\\System32\\winhttp_upd.dll`, the `$STANDARD_INFORMATION` (`$SI`) Created timestamp is `2019-08-14T08:00:00Z`, whereas the `$FILE_NAME` (`$FN`) Created timestamp in the same `$MFT` record is `2026-11-19T02:41:12Z`! What does this prove?',
    answer: 'The attacker used **timestomping (`T1070.006`)** to backdate `$SI`, while kernel-only `$FN` reveals the true `2026-11-19` drop time.',
    distractors: [
      'The DLL was genuinely compiled and installed in August 2019 before Windows existed.',
      'NTFS `$FILE_NAME` updates every time an analyst views the file in Notepad.',
      'The hardware write-blocker corrupted `$MFT` record sequence numbers.',
    ],
    rationale: 'User-mode Win32 APIs (`SetFileTime` / PowerShell `(Get-Item ...).CreationTime = ...`) easily forge `$STANDARD_INFORMATION` (`shown in Explorer`), whereas **`$FILE_NAME` (`$FN`)** inside the `$MFT` can only be modified by the Windows NTFS kernel driver—making `$SI << $FN` smoking-gun proof of anti-forensic **timestomping**.',
    wrongReasons: [
      'a file cannot be created in the NTFS directory (`$FN` = Nov 2026) seven years after its claimed local creation (`$SI` = 2019) without timestamp manipulation (or archive extraction preserving mtime while creation `$FN` reflects drop time—still proving Nov 2026 placement!).',
      'viewing a file in Notepad never rewrites its `$FILE_NAME` Created timestamp.',
      'write-blockers prevent writes completely and never alter `$MFT` timestamps.',
    ],
    verify: () => Date.parse('2019-08-14T08:00:00Z') < Date.parse('2026-11-19T02:41:12Z'),
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'An attacker executed `C:\\Temp\\rubeus.exe` at `03:10Z` and immediately ran `del C:\\Temp\\rubeus.exe` at `03:11Z`. Which two Windows forensic artifacts prove `rubeus.exe` **actually executed**, how many times it ran, its last run timestamp, and its SHA-1 hash even after the `.exe` was deleted?',
    answer: 'Windows **Prefetch (`C:\\Windows\\Prefetch\\RUBEUS.EXE-<hash>.pf`)** and **`Amcache.hve`** (`+ Shimcache`).',
    distractors: [
      '`C:\\Windows\\System32\\drivers\\etc\\services` and `hosts` text files.',
      'Desktop `Recycle.Bin` `$I` files (when deleted via `del` CLI!) and `boot.ini`.',
      'Printer spool `.SPL` files and `fontcache.dat`.',
    ],
    rationale: 'Windows **Prefetch (`.pf`)** records up to the last 8 execution timestamps, total run count, and referenced files/directories for faster app launches, while **`Amcache.hve`** records first-run metadata, full path, file size, and **SHA-1 hash**—both surviving command-line `del` file deletion!',
    wrongReasons: [
      '`etc\\services` and `hosts` are static port/name lookup tables with zero execution tracking.',
      'command-line `del` bypasses `$Recycle.Bin` completely, and neither tracks execution counts.',
      'print spool and font cache artifacts do not log general CLI executable runs.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During Linux persistence forensics on a compromised Ubuntu server, `ps aux`, `ls /tmp`, and `netstat` mysteriously hide the attacker\'s C2 process and port—even when run as `root`! Inspecting `/etc/ld.so.preload` reveals `/lib/x86_64-linux-gnu/libudev-sync.so` (unsigned, dropped yesterday). How is the attacker hiding?',
    answer: 'Userland **`LD_PRELOAD` shared-library rootkit (`T1574.006`)** hooking `readdir()` and socket libc functions in dynamically linked tools.',
    distractors: [
      'A hardware switch ACL blocking `ps aux` terminal output.',
      'Standard Ubuntu `systemd-resolved` DNS stub caching.',
      'SELinux `Enforcing` policy hiding legitimate `sshd` daemons.',
    ],
    rationale: 'Listing a malicious `.so` inside `/etc/ld.so.preload` (or `LD_PRELOAD`) forces the dynamic linker (`ld-linux.so`) to inject that library into **every** dynamically linked userland binary (`ps`, `ls`, `ss`, `netstat`, `lsof`), intercepting `readdir`/`fopen` to filter out attacker PIDs and files (`defeated via statically compiled busybox tools or offline disk mounting!`).',
    wrongReasons: [
      'network switches cannot selectively strip lines out of local `ps aux` stdout.',
      '`systemd-resolved` handles local DNS on `127.0.0.53` and never touches `/etc/ld.so.preload`.',
      'Ubuntu defaults to AppArmor rather than SELinux, and neither injects rogue `.so` preload hooks.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Where on a Windows endpoint should a forensic analyst hunt for **fileless WMI Event Subscription persistence (`T1546.003`)** that executes a hidden PowerShell payload every time system uptime passes 5 minutes—with **zero** files in Startup folders or Registry `Run` keys?',
    answer: 'The CIM/WMI repository (`C:\\Windows\\System32\\wbem\\Repository\\OBJECTS.DATA` — `__EventFilter`, `CommandLineEventConsumer`, and `__FilterToConsumerBinding`) + Sysmon Events `19/20/21`.',
    distractors: [
      'Browser `Bookmarks.bak` JSON inside Chrome user profiles.',
      'Windows `C:\\PerfLogs` empty folder permissions.',
      'DHCP client lease options on the wireless network adapter.',
    ],
    rationale: 'Permanent **WMI Event Subscriptions** bind three WMI class instances inside `OBJECTS.DATA` (`root\\subscription`: `__EventFilter` trigger + `CommandLineEventConsumer`/`ActiveScriptEventConsumer` payload + `__FilterToConsumerBinding`), running as `SYSTEM` across reboots without touching Registry `Run` keys (logged by Sysmon Event IDs `19, 20, 21`).',
    wrongReasons: [
      'Chrome bookmarks never execute `SYSTEM` code at 5-minute OS uptime.',
      'empty folder ACLs do not trigger timed PowerShell execution.',
      'DHCP lease options configure IP/DNS settings rather than WMI `root\\subscription` consumers.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An analyst opens a `450 MB` incident `.pcap` in Wireshark and wants to isolate (1) all cleartext HTTP `POST` requests to `198.51.100.0/24` and (2) extract an unencrypted `.exe` downloaded over HTTP. Which Wireshark display filter and extraction feature accomplish this?',
    answer: 'Display filter `http.request.method == "POST" && ip.dst == 198.51.100.0/24`; extract binaries via `File -> Export Objects -> HTTP`.',
    distractors: [
      'BPF capture filter `arp only`; extract binaries via `Edit -> Preferences -> Font`.',
      'Display filter `tcp.flags.syn == 0 && icmp`; extract binaries via `Statistics -> IO Graph`.',
      'Display filter `dns.qry.type == 28`; extract binaries via `Analyze -> Decode As RTP`.',
    ],
    rationale: 'Wireshark\'s display filter `http.request.method == "POST" && ip.dst == 198.51.100.0/24` isolates outbound HTTP POSTs to that CIDR, while **`File -> Export Objects -> HTTP`** (or `SMB` / `IMF`) reassembles TCP streams and saves transferred payloads directly for safe sandbox/hash analysis.',
    wrongReasons: [
      '`arp` filters Layer 2 address resolution and font settings cannot extract HTTP binaries.',
      '`icmp` filters ping/control messages rather than TCP HTTP transfers, and IO Graphs plot bandwidth.',
      '`dns.qry.type == 28` filters IPv6 `AAAA` lookups and RTP decodes VoIP audio.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Forensic inspection of a Windows workstation reveals a suspicious `380 KB` executable hidden inside an **NTFS Alternate Data Stream (`ADS`, `T1564.004`)** attached to `C:\\Users\\Public\\readme.txt:update.exe`! Why did a user running standard `dir C:\\Users\\Public` see only a `14-byte` `readme.txt` file, and which flag exposes ADS streams?',
    answer: 'Default `dir` displays only the primary `$DATA` stream size (`14 bytes`); `dir /r` (or `Get-Item -Stream *`) enumerates secondary `:update.exe:$DATA` streams.',
    distractors: [
      'Alternate Data Streams are stored in volatile CPU L3 cache and vanish on `dir`.',
      'NTFS compresses `380 KB` executables into `14 bytes` using quantum deduplication.',
      '`dir` hides all files larger than `100 KB` on Windows 11 by default.',
    ],
    rationale: 'NTFS supports multiple named `$DATA` attributes per `$MFT` record (`filename:streamname`); Explorer and plain `dir` report only the unnamed default `$DATA` stream (`14 bytes`), whereas **`dir /r`** or PowerShell `Get-Item C:\\Users\\Public\\readme.txt -Stream *` (and `$MFT` forensic parsers) immediately expose `:update.exe:$DATA` (`380 KB`).',
    wrongReasons: [
      'NTFS Alternate Data Streams reside persistently on disk inside the NTFS volume, not CPU cache.',
      '`380 KB` encrypted/compiled PE binaries cannot losslessly compress to `14 bytes`.',
      'plain `dir` displays normal files of any size (`MB`/`GB`) unless hidden in a named ADS or `+h`/`+s` attributes.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'When reconstructing USB thumb-drive exfiltration on a Windows 10/11 laptop after the employee unplugged the USB stick, which Registry keys record the exact **USB vendor, product, unique hardware serial number**, and first/last connection timestamps?',
    answer: '`HKLM\\SYSTEM\\CurrentControlSet\\Enum\\USBSTOR` (plus `USB`, `MountedDevices`, and `setupapi.dev.log`).',
    distractors: [
      '`HKCU\\Control Panel\\Desktop\\Wallpaper` and `Colors`.',
      '`HKLM\\HARDWARE\\DESCRIPTION\\System\\CentralProcessor\\0`.',
      '`HKCU\\Software\\Microsoft\\Internet Explorer\\TypedURLs`.',
    ],
    rationale: 'Windows records every connected USB mass-storage device\'s Vendor ID, Product ID, firmware revision, **unique hardware serial number**, assigned drive letter/GUID (`MountedDevices` + `NTUSER.DAT\\MountPoints2` per user!), and first-install timestamp (`setupapi.dev.log` + Event Logs `2003/2100`) under **`Enum\\USBSTOR`**.',
    wrongReasons: [
      'Desktop theme registry keys store wallpaper paths and RGB colors rather than USB hardware serials.',
      '`CentralProcessor\\0` describes the host CPU model string.',
      '`TypedURLs` records Legacy IE address-bar URLs rather than physical USB storage mounts.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'On a compromised Linux server, which five persistence locations MUST an incident responder audit before declaring the host clean if rebuilding isn\'t yet complete?',
    answer: '`~/.ssh/authorized_keys`, `/etc/crontab` + `/var/spool/cron/*`, `/etc/systemd/system/*` services/timers, `/etc/ld.so.preload`, and `~/.bashrc` / `/etc/profile.d/*`.',
    distractors: [
      '`/proc/cpuinfo`, `/proc/meminfo`, `/dev/null`, `/dev/zero`, and `/etc/motd` only.',
      'Windows `HKLM\\Run`, `C:\\Windows\\Prefetch`, and `Amcache.hve`.',
      '`/usr/share/dict/words` and `/usr/share/man/man1` documentation pages.',
    ],
    rationale: 'Linux adversaries maintain access primarily by dropping rogue SSH public keys (`authorized_keys`), scheduling system/user cron jobs or `systemd` services/timers, hijacking `/etc/ld.so.preload` (or kernel `LKM` modules), and backdooring shell startup profiles (`.bashrc`, `/etc/profile.d/`).',
    wrongReasons: [
      '`/proc/cpuinfo` and `/dev/null` are pseudo-files/devices that cannot persist attacker commands across reboots.',
      'Windows Registry hives and Prefetch do not exist on Linux.',
      'dictionary wordlists and `man` pages are static text files rather than autostart execution hooks.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Windows `SRUM` (**System Resource Usage Monitor** — `C:\\Windows\\System32\\sru\\SRUDB.dat`) is parsed during an exfiltration investigation where the attacker deleted their malware binary AND cleared the Windows Security EVTX log. What crucial evidence does `SRUDB.dat` still retain for `30–60 days`?',
    answer: 'Per-application and per-user SID **bytes sent / bytes received** over each network interface in hourly buckets!',
    distractors: [
      'Full decrypted TLS packet payloads of every HTTPS webpage visited.',
      'Cleartext Active Directory passwords of every domain administrator.',
      'Complete source code of deleted remote web servers.',
    ],
    rationale: 'Windows **`SRUDB.dat`** (ESE database) tracks 30–60 days of hourly execution CPU cycles AND **exact network `BytesSent` / `BytesRecvd`** tied to full executable path (`AppId`) and user `SID`—proving e.g. `C:\\Temp\\sync.exe` under `SID -1104` uploaded `18.4 GB` on Tuesday night even after `sync.exe` and EVTX logs were wiped!',
    wrongReasons: [
      '`SRUM` records volumetric resource/byte counters per process rather than full Layer 7 packet captures.',
      '`SRUDB.dat` logs user SIDs (`S-1-5-21-...`), never cleartext passwords.',
      '`SRUM` tracks local process resource consumption, not remote server source code.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.4', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'An analyst uses `Plaso / log2timeline` and `Timesketch` to fuse `$MFT`, `UsnJrnl`, `EVTX`, `Prefetch`, Registry `LastWrite` times, and browser `History` SQLite tables from three servers into one **Super Timeline**. Why must every artifact parser normalize Windows `FILETIME` (`100-ns intervals since 1601-01-01 UTC`) and Unix `epoch` (`seconds since 1970-01-01 UTC`) carefully against local Registry/event timezones?',
    answer: 'Mixing raw local-time text logs with native UTC `FILETIME`/`epoch` binary structures shifts events by hours and fabricates false attack sequences.',
    distractors: [
      'Windows `FILETIME` resets to zero every leap year.',
      'Unix `epoch` timestamps count backward toward 1970.',
      '`Super Timelines` delete original forensic `.E01` disk images during parsing.',
    ],
    rationale: 'NTFS `$MFT`, `EVTX` XML `TimeCreated`, and Registry hive `LastWrite` cells natively store **UTC `FILETIME`**, whereas certain flat application/Apache/syslog text files may record **local wall time**; `log2timeline` normalizes every parser output onto a unified microsecond **UTC** timeline so cross-artifact pivoting is second-accurate.',
    wrongReasons: [
      '64-bit Windows `FILETIME` increments monotonically since January 1, 1601 without resetting on leap years.',
      'Unix epoch counts *forward* in seconds/milliseconds since `1970-01-01T00:00:00Z`.',
      '`log2timeline` reads forensic images non-destructively to output a `.plaso` storage file.',
    ],
    verify: () => Date.UTC(1970, 0, 1) === 0 && Date.UTC(1601, 0, 1) < 0,
  },

  // ================= CYSA3.5 (12 items) =================
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'Forensic timeline analysis proves a ransomware affiliate exploited an unpatched edge portal and dropped a web shell on **October 3**, moved laterally to AD on **October 9**, and triggered encryption at `01:00Z` on **October 20**. Immutable VM backups exist nightly from **September 25 through October 19**. How must the team handle `October 19` application recovery?',
    answer: 'Do NOT blindly boot the `Oct 19` OS image onto production (it harbors the `Oct 3` web shell + backdoors!); rebuild OS/app tiers from **clean golden images + latest patches**, and restore **validated data** scanned for IOCs.',
    distractors: [
      'Restore the `October 19` full VM snapshot directly to the internet DMZ unpatched to minimize RTO.',
      'Pay the attacker\'s Bitcoin ransom demand instead of using immutable backups.',
      'Restore `October 10` Domain Controller snapshots without rotating `krbtgt` or admin passwords.',
    ],
    rationale: 'Because **adversary dwell time** spanned `17 days` (`Oct 3 -> Oct 20`), every full VM image between `Oct 3` and `Oct 19` contains the implanted web shell, persistence tasks, and unpatched initial-access CVE! Clean recovery rebuilds compute from **known-good patched golden images/IaC** and imports only scanned, integrity-verified application data.',
    wrongReasons: [
      'restoring the unpatched `Oct 19` VM puts both the `Oct 3` web shell and original RCE right back online for immediate re-encryption!',
      'when clean immutable data backups exist, paying ransom funds criminals with no guarantee of clean binaries.',
      'an `Oct 10` snapshot post-dates the `Oct 9` AD compromise and leaves stolen hashes valid.',
    ],
    verify: () => (Date.UTC(2026, 9, 20) - Date.UTC(2026, 9, 3)) / 86400000 === 17,
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During Active Directory eradication after confirming `ntds.dit` (`including the krbtgt hash`) was exfiltrated, why MUST administrators reset the **`krbtgt` account password TWICE** (waiting for full AD replication between resets) rather than just once?',
    answer: 'Active Directory KDCs keep `krbtgt` password history `N` and `N-1` valid to avoid breaking in-flight tickets—so a single reset leaves the stolen hash valid as `N-1`!',
    distractors: [
      'The first `krbtgt` password reset only updates DNS `SRV` records.',
      'Active Directory ignores odd-numbered password changes on Tuesdays.',
      'Resetting `krbtgt` once deletes all user Organizational Units.',
    ],
    rationale: 'Domain Controllers accept Kerberos TGTs signed with **both** the current `krbtgt` key (`kvno N`) AND the immediately previous key (`kvno N-1`) for seamless key rollover; therefore, resetting `krbtgt` only *once* shifts the attacker\'s stolen key into `N-1` where forged **Golden Tickets keep working for up to 10 hours/years**! A **second reset** (spaced after forest replication / ticket validation planning) purges the stolen hash out of `N-1`.',
    wrongReasons: [
      '`krbtgt` resets rotate Kerberos KDC secret keys in `ntds.dit`, not DNS `SRV` records.',
      'AD processes every authorized `krbtgt` reset regardless of day; key history (`N-1`) is the exact reason.',
      'rotating `krbtgt` invalidates Kerberos TGTs (when done twice) without deleting OUs.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'A Linux database server suffered a **kernel-mode rootkit (`LKM`)** compromise. A sysadmin proposes running `rm /tmp/exploit` and restarting `mysqld` to save 40 minutes instead of rebuilding the server. What should the Incident Responder insist upon?',
    answer: 'Wipe/decommission the infected VM and **rebuild from a verified clean golden image + IaC**, because kernel rootkits subvert OS trust completely.',
    distractors: [
      'Approve `rm /tmp/exploit` and close the incident immediately without rescanning.',
      'Run `chmod 644 /tmp` and leave the rooted kernel running in production.',
      'Install a second antivirus agent on top of the compromised ring-0 kernel.',
    ],
    rationale: 'Once an adversary executes in **Ring 0 (kernel mode)** or UEFI firmware, every OS binary, syscall table, and security agent on that host is untrustworthy; NIST SP 800-61 mandates **complete reimaging / immutable VM replacement from known-good media** (and UEFI/BMC firmware verification on bare metal).',
    wrongReasons: [
      'deleting a staging file in `/tmp` leaves kernel hooks, backdoor SSH keys, and hidden modules active.',
      'changing `/tmp` permissions does zero to evict a Ring 0 kernel rootkit.',
      'installing an AV agent onto an already-subverted kernel lets the rootkit blind or tamper with the agent.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'According to **NIST SP 800-88 Rev. 1** (*Guidelines for Media Sanitization*), match **Clear**, **Purge**, and **Destroy** to their technical meaning when retiring storage media.',
    answer: '**Clear** = logical overwrite against standard keyboard/OS recovery; **Purge** = cryptographic erase / firmware sanitize infeasible for lab recovery (media reusable); **Destroy** = shredding/incineration/disintegration rendering media physically unusable.',
    distractors: [
      '**Clear** = physical shredding; **Purge** = dragging files to Recycle Bin; **Destroy** = `format /q`.',
      '**Clear** = degaussing SSDs; **Purge** = deleting partition tables only; **Destroy** = reusing drives externally.',
      'All three terms mean running `del *.*` before donating drives to charity.',
    ],
    rationale: 'NIST SP 800-88 defines three progressive sanitization levels: **Clear** (logical sector overwrite), **Purge** (e.g., NVMe/ATA Sanitize Block Erase or **Cryptographic Erase** destroying the hardware SED media encryption key—defeating state-of-the-art lab recovery while preserving drive reuse), and **Destroy** (physical disintegration/pulverizing/incineration to `<= 2mm` particles for top-secret/damaged media; note degaussing works on magnetic HDDs/tapes, *not* flash SSDs!).',
    wrongReasons: [
      'this scrambles all three definitions (`Recycle Bin` and `format /q` aren\'t even NIST Clear!).',
      'magnetic degaussers have **zero** effect on NAND flash SSDs (which store charge in transistors, not magnetic domains!).',
      '`del *.*` leaves 100% of file contents recoverable in unallocated sectors.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Why does magnetic **degaussing** fail to sanitize solid-state drives (`NVMe / SATA NAND SSDs`), and which NIST SP 800-88 methods properly sanitize retired SSDs holding regulated ePHI?',
    answer: 'NAND flash stores data as electronic charges in floating-gate/charge-trap cells rather than magnetic domains; use **ATA/NVMe Sanitize + Cryptographic Erase (`Purge`)** or **physical shredding/disintegration (`Destroy`)**.',
    distractors: [
      'SSDs use thicker cobalt platters requiring twice the Gauss field strength.',
      'Single-pass `dd if=/dev/zero` reaches 100% of over-provisioned bad blocks on worn SSDs.',
      'Renaming the Windows volume label to `EMPTY` purges NAND flash cells.',
    ],
    rationale: 'Degaussers collapse **magnetic** fields on spinning HDD platters and LTO tapes, doing nothing to solid-state NAND flash chips (and single-pass OS overwrites can miss wear-leveled **over-provisioned / remapped blocks**!); NIST SP 800-88 prescribes controller-level **NVMe/ATA Sanitize + Cryptographic Erase** (`Purge`) or fine-particle **physical shredding/disintegration** (`Destroy`).',
    wrongReasons: [
      'SSDs contain zero magnetic platters regardless of degaussing coil strength.',
      'Flash Translation Layer (`FTL`) wear-leveling hides over-provisioned spare blocks from standard OS LBA writes.',
      'renaming a volume label alters ~32 bytes of metadata and sanitizes zero data.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'During the **Recovery** phase after eradicating an intrusion, why do responders bring rebuilt systems back online in **phased business-priority waves (`RTO/RPO tiers`) with heightened 30-day SIEM/EDR watchlists**?',
    answer: 'Validates clean operation under controlled load and catches any missed persistence or re-compromise attempt immediately.',
    distractors: [
      'Heightened post-recovery monitoring is unnecessary once OS patches are installed.',
      'Restoring non-critical breakroom TVs before Tier-0 Domain Controllers minimizes financial loss.',
      'Turning off SIEM alerts for 30 days gives IT operations peace and quiet.',
    ],
    rationale: 'Threat actors frequently plant redundant footholds (secondary cloud API keys, forgotten VPN accounts, partner tunnels) and aggressively try to re-enter right after eviction; **phased recovery** ordered by Business Impact Analysis (`Tier 0 Identity/Core -> Tier 1 Revenue/Clinical -> Tier 2/3`) paired with **hyper-vigilant IOC/TTP watchlists** ensures rapid detection if a hidden backdoor fires.',
    wrongReasons: [
      'assuming 100% eradication without post-recovery validation is how repeat ransomware hits happen days later.',
      'Tier-0 identity (`AD/DNS/PKI`) and Tier-1 mission-critical systems always recover *before* low-priority endpoints.',
      'disabling SIEM alerts post-recovery invites silent re-infection.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Within `5–10 business days` of closing a major security incident, the IR lead convenes a **Post-Incident Lessons Learned (`After-Action Review`)** meeting (`NIST SP 800-61 Phase 4`). What tone and concrete outputs make this meeting effective?',
    answer: 'A **blameless, objective retrospective** producing assigned, tracked action items for SIEM detections, architecture hardening, and playbook updates.',
    distractors: [
      'A punitive public shaming session firing whoever first reported the phishing email.',
      'An undocumented casual hallway chat with zero follow-up tickets.',
      'Rewriting historical incident timestamps so MTTR looks shorter for auditors.',
    ],
    rationale: 'Blameless post-mortems encourage transparent timeline reconstruction (`what happened, what worked, where visibility/tooling lagged`) and turn expensive incidents into durable **Phase 1 Preparation** upgrades (new Sigma rules, MFA/ACL fixes, updated runbooks) with owners and due dates.',
    wrongReasons: [
      'punishing employees who report phishing guarantees staff will hide future clicks, exploding MTTD!',
      'unrecorded chats without tracked engineering tickets let the exact same root cause recur next quarter.',
      'falsifying incident logs violates professional ethics and regulatory audit integrity.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'An attacker exploited `CVE-2026-8801` on an edge appliance, created rogue local admin `svc_backup2`, installed a cron reverse shell, and stole an AWS IAM key from `/opt/app/.env`. If the team **rebuilds the appliance AND patches `CVE-2026-8801`** (`eliminating the cron shell and svc_backup2`), yet **forgets to rotate the stolen AWS IAM key**, what happens?',
    answer: 'Incomplete eradication — the attacker retains direct cloud API access via the unrotated AWS IAM credential despite losing the edge appliance.',
    distractors: [
      'Patching `CVE-2026-8801` automatically revokes all AWS IAM keys globally.',
      'Stolen AWS IAM keys stop working whenever an on-premises Linux VM is deleted.',
      'Cron reverse shells are required for AWS CLI `s3api` calls to function.',
    ],
    rationale: 'Complete **Eradication** must sever **every** lateral/cloud credential harvested during dwell time—not just the initial host foothold! Any secret, SSH key, TLS private key, Kerberos hash, or cloud `AKIA` key present on a compromised system must be treated as **compromised and rotated/revoked**.',
    wrongReasons: [
      'patching an on-premises edge binary has zero connection to AWS IAM control-plane credential revocation.',
      'static IAM user access keys work from any internet IP worldwide independent of the deleted VM.',
      'attackers run `aws s3 sync` directly from their own machines once they copy the `AKIA` key.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Before promoting a rebuilt web server back into the production load-balancer pool during **Recovery Validation**, which three technical checks MUST pass?',
    answer: '(1) Clean credentialed vulnerability + CIS baseline scan, (2) confirmed EDR/SIEM agent telemetry heartbeats, and (3) functional application smoke checks.',
    distractors: [
      '(1) Disable host firewall, (2) grant `chmod 777 /var/www`, and (3) skip vuln scanning.',
      '(1) Expose SSH port 22 to `0.0.0.0/0`, (2) enable `PermitRootLogin`, and (3) turn off NTP.',
      '(1) Copy `.aspx` files from the quarantined infected disk directly into `/var/www`.',
    ],
    rationale: '**Recovery Validation** verifies the rebuilt node is **secure** (zero missing critical patches or baseline regressions via credentialed scan), **observable** (EDR + NTP + SIEM forwarding verified live), and **functional** (application health checks pass) *before* re-exposing it to live traffic.',
    wrongReasons: [
      'disabling firewalls and setting `777` webroots introduces brand-new critical exposures during recovery.',
      'exposing root SSH to the internet and breaking NTP violate every baseline security control.',
      'copying unvetted scripts off the compromised disk re-implants the attacker\'s web shells!',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Business Impact Analysis (`BIA`) defines `RPO = 15 minutes` and `RTO = 2 hours` for the payment ledger. Nightly backups run once every `24 hours` at `00:00Z`, and bare-metal tape restore takes `9 hours`. When ransomware strikes at `14:00Z`, how much data loss and downtime occur—and which both-metric gap did DR engineering fail to meet?',
    answer: '`14 hours` of data loss (`exceeding 15-min RPO by 13h 45m`) and `9 hours` of downtime (`exceeding 2-hr RTO by 7h`) — both RPO and RTO were violated.',
    distractors: [
      '`0 minutes` of data loss and `15 minutes` of downtime — nightly tape meets both targets.',
      '`14 hours` of downtime (`RPO`) and `9 hours` of data loss (`RTO`).',
      'Only `RTO` was violated because `24-hour` backups satisfy a `15-minute` RPO.',
    ],
    rationale: '**RPO** (*Recovery Point Objective* = max tolerable data loss age) required `<= 15 min` continuous/log-shipping replication, whereas `00:00Z -> 14:00Z` lost **`14 hours` of transactions**; **RTO** (*Recovery Time Objective* = max tolerable service outage duration) required `<= 2 hours`, whereas tape restore took **`9 hours`**!',
    wrongReasons: [
      '24-hour batch tape backups cannot deliver 15-minute RPO or 2-hour RTO.',
      'this swaps RPO (data-loss time backward to last clean point: `14h`) with RTO (outage time forward to recovery: `9h`).',
      'losing 14 hours of payment transactions severely breaches a 15-minute RPO (`56x` over budget!).',
    ],
    verify: () => (14 * 60 - 15 === 825) && (9 - 2 === 7),
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'After containing and eradicating a Business Email Compromise (`BEC`) on an accounting mailbox, which **mailbox-specific persistence artifacts** do attackers routinely leave behind that survive password resets + MFA enrollment if responders forget to purge them?',
    answer: 'Hidden **Inbox/Transport Forwarding Rules**, **RSS/Sweep rules**, **delegated mailbox permissions**, and **OAuth third-party app consents**.',
    distractors: [
      'Desktop monitor HDMI refresh-rate profiles.',
      'Local Ethernet NIC jumbo-frame MTU settings.',
      'Printer toner low-ink SNMP warning thresholds.',
    ],
    rationale: 'BEC actors immediately create stealthy **Inbox rules** (e.g., rule named `"."` moving messages with `"invoice"`, `"ACH"`, or `"security"` to `RSS Subscriptions` / `Archive` while auto-forwarding externally), add **mailbox delegates**, or register **OAuth apps**—every one of which must be audited and deleted during BEC eradication!',
    wrongReasons: [
      'display refresh rates have zero connection to cloud Exchange/Workspace mailbox persistence.',
      'workstation NIC MTU settings do not forward cloud emails.',
      'printer SNMP alerts cannot exfiltrate accounting wire-transfer threads.',
    ],
  },
  {
    chapter: 3, topicId: 'CYSA3.5', practiceId: S4, difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When an organization completes incident eradication and updates its **Indicators of Compromise (`IOCs`) & TTP detections**, what sanitized external contribution strengthens collective ecosystem defense without leaking victim PII or privileged legal admissions?',
    answer: 'Share anonymized attacker infrastructure/capability IOCs and ATT&CK TTPs (`TLP:AMBER` or `TLP:GREEN` via Legal approval) with sector **ISACs** and **CISA**.',
    distractors: [
      'Publish unredacted customer SSNs and employee passwords on Pastebin.',
      'Upload master forensic disk images containing trade secrets to public GitHub.',
      'Launch retaliatory DDoS attacks against foreign hospital networks.',
    ],
    rationale: 'Sharing **sanitized, non-attributable attacker IOCs** (C2 IPs/domains, malware hashes, YARA/Sigma rules, ATT&CK TTPs) under appropriate **TLP markings** through sector ISACs (`FS-ISAC`, `H-ISAC`, `MS-ISAC`) and CISA helps peer defenders block the same campaign while protecting victim privacy and privilege.',
    wrongReasons: [
      'publishing victim PII/credentials causes a secondary data breach and severe regulatory penalties.',
      'uploading raw forensic images exposes proprietary IP, keys, and personal data.',
      'offensive hack-back/DDoS violates criminal computer-fraud laws (`CFAA`) and risks collateral harm.',
    ],
  },
];

module.exports = { CYSA_ITEMS_D3 };
