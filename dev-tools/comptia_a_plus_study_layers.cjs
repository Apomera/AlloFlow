'use strict';

// Study layers for CompTIA A+ Core 1 & Core 2 Native Learning Library:
// 5 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unscored A+ PBQ & Troubleshooting workshops, 20 flashcards (back >= 80c),
// 5 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans,
// 5 unitReviewRoutes, 3 reviewLadders, 3 timed practiceForms.

const { APLUS_UNITS, TOPIC_SPECS, unitReferences } = require('./comptia_a_plus_blueprint.cjs');

function chId(unitNum) {
  return `aplus-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return APLUS_UNITS[unitNum - 1].id;
}

function buildAplusStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (5 — 1 per domain)
  const quickReference = [
    {
      id: 'aplus-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Core 1 Mobile & Networking Quick Reference: Ports, Cabling, Subnets & Wi-Fi',
      formulas: [
        'Usable IPv4 Hosts = 2^(32 - CIDR) - 2 (/24 = 254, /25 = 126, /26 = 62, /27 = 30, /28 = 14, /30 = 2).',
        'Key Ports: FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, HTTP 80, IMAP 143, HTTPS 443, SMB 445, RDP 3389.',
      ],
      decisionRules: [
        'APIPA (169.254.0.0/16) = DHCP unreachable; Ping IP OK + Name fails = DNS fault; Plenum (CMP) required in HVAC air returns.',
        '2.4 GHz non-overlapping channels are strictly 1, 6, and 11; Cat 6A sustains 10 Gbps across 100 m; SMF spans kilometers.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'aplus-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Core 1 Hardware, Power, RAID & Printer Quick Reference',
      formulas: [
        'RAID Usable: RAID0 = N*S, RAID1 = (N/2)*S, RAID5 = (N-1)*S (min 3), RAID6 = (N-2)*S (min 4), RAID10 = (N/2)*S (min 4).',
        'Power & Memory: P = V * I; Wall Watts = DC Load / Efficiency; Dual-Channel DDR4-3200 = 3200 * 8 * 2 = 51,200 MB/s; 1 TB = 931.3 GiB.',
      ],
      decisionRules: [
        'Laser EP 7 steps: Process -> Charge -> Expose -> Develop -> Transfer -> Fuse -> Clean (smudging toner = fuser fault).',
        'Enable Intel VT-x/AMD-V in UEFI for 64-bit VMs; never reuse modular PSU cables across different PSU brands.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'aplus-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Core 2 Operating Systems Quick Reference: Windows CLI, NTFS/Share & Linux',
      formulas: [
        'Linux chmod Octal: r = 4, w = 2, x = 1 across Owner / Group / Other (750 = rwxr-x---; 644 = rw-r--r--).',
        'Partition & File Limits: MBR <= 2 TB (4 primary); GPT > 2 TB (128 primary); FAT32 <= 4 GB/file; exFAT = cross-OS large files.',
      ],
      decisionRules: [
        'Network SMB access = MOST RESTRICTIVE of Share and NTFS; Windows Domain Join, BitLocker & RDP Host require Pro/Enterprise.',
        'Repair sequence: DISM /RestoreHealth -> sfc /scannow; stale DNS -> ipconfig /flushdns; socket PIDs -> netstat -ano.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'aplus-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Core 2 Endpoint & SOHO Security Quick Reference',
      formulas: [
        '7-Step Malware Removal: 1.Investigate -> 2.Quarantine -> 3.Disable Restore -> 4.Remediate -> 5.Schedule/Patch -> 6.Enable Restore -> 7.Educate.',
        'SOHO Baseline: WPA3-SAE or WPA2-AES + Change Default Login + Disable WPS/UPnP/WAN Admin + Isolated Guest SSID.',
      ],
      decisionRules: [
        'BitLocker/FileVault protects stolen drives against offline mounting; access control vestibules stop physical tailgating.',
        'Never degausser-wipe an SSD (use Secure Erase, crypto-erase, or physical shredding); HDDs support overwrite, degauss, or shred.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'aplus-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Core 2 Software Troubleshooting & IT Operations Quick Reference',
      formulas: [
        '6-Step Troubleshooting: 1.Identify (Backup) -> 2.Theory -> 3.Test -> 4.Plan/Implement -> 5.Verify/Prevent -> 6.Document.',
        'Restore Counts: Differential = Full + Latest Diff (2 sets); Incremental = Full + Every Incremental since Full.',
      ],
      decisionRules: [
        'BSOD after driver update -> Safe Mode Driver Rollback; stuck Print Spooler -> stop service, clear spool\\PRINTERS, restart.',
        'Swollen Li-Ion battery -> power off & hazardous isolation; prohibited/illegal files -> preserve evidence, log chain of custody, escalate.',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (30 terms — 6 per domain)
  const glossarySpecs = [
    [1, 'SO-DIMM', 'Small Outline Dual In-Line Memory Module sized for laptops and compact mini-PCs with fewer pins than desktop DIMMs.'],
    [1, 'Digitizer', 'Touch-sensitive glass sensor layered over a mobile display panel that converts finger taps into digital coordinates.'],
    [1, 'APIPA (169.254.0.0/16)', 'Automatic Private IP Addressing range self-assigned by a client when no DHCP server responds, permitting local-link traffic only.'],
    [1, 'Plenum Cable (CMP)', 'Fire-retardant low-smoke network cabling jacket required by building code inside HVAC air-handling ceiling spaces.'],
    [1, 'Single-Mode Fiber (SMF)', 'Narrow-core yellow-jacket optical cable using laser transceivers to transmit high-bandwidth Ethernet over kilometer-scale spans.'],
    [1, 'MDM Selective Wipe', 'Mobile Device Management action erasing managed corporate email and container apps on a BYOD phone while leaving personal data intact.'],
    [2, 'UEFI Secure Boot', 'Firmware security feature verifying cryptographic signatures on OS bootloaders to block rootkits and unauthorized boot media.'],
    [2, 'Dual-Channel Memory', 'Matched RAM modules seated in paired motherboard slots to double theoretical peak memory bandwidth.'],
    [2, 'RAID 5 Distributed Parity', 'Storage array of three or more disks delivering (N-1) usable capacity and surviving one simultaneous drive failure.'],
    [2, '80 Plus Efficiency', 'Power supply certification measuring the fraction of AC wall power delivered as usable DC output (e.g., 90% Gold at 50% load).'],
    [2, 'Fuser Assembly', 'Heated pressure roller assembly inside a laser printer that melts powdered toner permanently onto paper fibers.'],
    [2, 'Type 1 Hypervisor', 'Bare-metal virtualization layer running directly on server hardware without an underlying desktop operating system.'],
    [3, 'GUID Partition Table (GPT)', 'Modern UEFI disk partitioning standard supporting drives larger than 2 TB and up to 128 primary partitions.'],
    [3, 'exFAT File System', 'Flash-friendly file system removing FAT32 4 GB file-size limits while preserving native Windows and macOS read/write access.'],
    [3, 'SFC & DISM', 'Paired Windows CLI repair tools: DISM restores the servicing component store while sfc /scannow verifies and replaces corrupt OS files.'],
    [3, 'Effective Share + NTFS Access', 'Windows network permission rule applying the most restrictive intersection of SMB Share permissions and NTFS file ACLs.'],
    [3, 'chmod Octal Mask', 'Three-digit Linux permission mask summing read (4), write (2), and execute (1) bits for Owner, Group, and Other.'],
    [3, 'Time Machine', 'Built-in macOS incremental backup utility preserving hourly, daily, and weekly system snapshots on external or SMB storage.'],
    [4, 'Access Control Vestibule', 'Two-door interlocking physical entry zone designed to prevent unauthorized tailgating into sensitive server or lab areas.'],
    [4, 'BitLocker / FileVault', 'Full-disk encryption technologies in Windows Pro/Enterprise and macOS preventing offline data theft if a drive is removed.'],
    [4, 'WPA3-SAE', 'Modern wireless security protocol using Simultaneous Authentication of Equals to defeat offline dictionary attacks on passphrases.'],
    [4, 'WPS & UPnP', 'SOHO router convenience features routinely disabled during hardening to stop PIN brute-force attacks and silent port openings.'],
    [4, 'Smishing vs. Vishing', 'Social engineering credential theft delivered over SMS text messages (smishing) versus fraudulent voice phone calls (vishing).'],
    [4, 'SSD Secure Erase', 'Controller-level sanitization command wiping flash storage cells safely because magnetic degaussers do not erase solid-state drives.'],
    [5, 'Driver Rollback', 'Device Manager recovery action reverting a newly updated Windows device driver to its prior stable version after a BSOD.'],
    [5, 'Windows Recovery Environment', 'Pre-boot repair suite (WinRE) offering Startup Repair, Safe Mode, System Restore, and CLI access when Windows fails to load.'],
    [5, 'Change Advisory Board (CAB)', 'Governance group reviewing scope, risk, maintenance windows, and rollback plans before approving production IT changes.'],
    [5, '3-2-1 Backup Strategy', 'Resilience rule keeping 3 copies of data across 2 different media types with at least 1 copy stored offsite or immutable.'],
    [5, 'ESD Wrist Strap', 'Grounded resistor band worn while servicing low-voltage PC boards to safely drain static electricity before touching components.'],
    [5, 'Chain of Custody', 'Chronological documentation tracking who collected, handled, and stored a device or digital evidence to preserve legal integrity.'],
  ];
  const glossary = glossarySpecs.map(([u, term, definition], idx) => ({
    id: `aplus-gl-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    term,
    definition,
    references: unitReferences(u),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'aplus-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Separating DHCP/APIPA, Gateway Routing & DNS Failures on Core 1',
      misconception: 'Blaming DNS or replacing an ISP modem when an endpoint shows 169.254.x.x or fails to ping its local default gateway.',
      diagnosticSignal: 'Picking ipconfig /flushdns when the adapter holds an APIPA link-local IP address.',
      steps: [
        'Inspect ipconfig /all or ip a first: 169.254.x.x means DHCP failed—check switch VLAN, cabling, and DHCP scope.',
        'Ping 127.0.0.1 (local stack), then default gateway, then external numeric IP (1.1.1.1).',
        'Diagnose DNS only when numeric IP pings succeed while domain-name lookups fail.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'aplus-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Eliminating RAID Capacity & Backup Myths on Storage Questions',
      misconception: 'Treating RAID as a backup or miscalculating RAID 5/6/10 usable space and minimum drive counts.',
      diagnosticSignal: 'Choosing RAID 0 for uptime, RAID 5 for 2 disks, or assuming RAID protects against ransomware encryption.',
      steps: [
        'Apply exact formulas: RAID 5 = (N-1)*S (min 3, 1 fail); RAID 6 = (N-2)*S (min 4, 2 fails); RAID 10 = (N/2)*S (min 4).',
        'Convert decimal drive labels accurately: 1 TB = 10^12 / 1024^3 = 931.3 GiB.',
        'Always pair RAID with offline/offsite 3-2-1 backups for deletion and ransomware recovery.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'aplus-pb-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mapping Laser Printer Defects Directly to the 7-Step EP Cycle',
      misconception: 'Replacing toner cartridges indiscriminately for smudging, ghosting, or paper-feed jams.',
      diagnosticSignal: 'Selecting toner replacement when unfused powder rubs off freshly printed paper.',
      steps: [
        'Recall the 7 EP steps: Processing, Charging, Exposing, Developing, Transferring, Fusing, Cleaning.',
        'Smearing/flaking toner = Fuser assembly; repeated ghost images = Cleaning blade or drum; vertical streak = scratched drum.',
        'Never plug a high-draw laser printer into a standard workstation UPS battery outlet.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'aplus-pb-04',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Mastering Windows Share + NTFS Intersection & Linux Octal Permissions',
      misconception: 'Assuming the broader permission wins over SMB shares or swapping chmod with chown on Linux.',
      diagnosticSignal: 'Granting remote Full Control when Share is Read and NTFS is Modify, or miscomputing r=4/w=2/x=1.',
      steps: [
        'Compute cumulative Share access and cumulative NTFS access separately (explicit Deny always overrides Allow).',
        'Take the MOST RESTRICTIVE intersection of Share and NTFS for network access; apply NTFS only for local login.',
        'Sum r=4, w=2, x=1 per Owner/Group/Other triad for chmod, and reserve chown strictly for ownership changes.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'aplus-pb-05',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Enforcing Strict 7-Step Malware Removal & Correct SSD vs. HDD Sanitization',
      misconception: 'Scanning before quarantining, leaving System Restore on during cleanup, or trying to degausser-wipe SSDs.',
      diagnosticSignal: 'Picking online antivirus scan before disconnecting Ethernet, or picking degaussing for retired NVMe drives.',
      steps: [
        'Follow the exact sequence: Investigate -> Quarantine -> Disable Restore -> Remediate -> Schedule/Update -> Enable Restore -> Educate.',
        'Remember degaussing destroys magnetic platters (HDD/tape) ONLY and has zero effect on flash NAND SSDs.',
        'Sanitize retired SSDs via controller Secure Erase, cryptographic erase, or physical shredding.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'aplus-pb-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Applying Change Management, Backup Restore Math & Chain-of-Custody Ethics',
      misconception: 'Confusing Differential vs. Incremental restore counts or unilaterally deleting prohibited files found during repair.',
      diagnosticSignal: 'Selecting only Wednesday Incremental for recovery or deleting illegal files instead of escalating.',
      steps: [
        'Differential restore = Full + Latest Differential (2 sets); Incremental restore = Full + ALL incrementals since Full.',
        'Verify scope, risk, CAB approval, maintenance window, and rollback plan before altering production devices.',
        'For prohibited/illegal material: stop work, preserve evidence, log chain of custody, maintain confidentiality, and escalate.',
      ],
      references: unitReferences(5),
    },
  ];

  // 4. Four Unscored A+ PBQ & Troubleshooting Workshops (all fields 100% unique)
  const constructedResponseWorkshops = [
    {
      id: 'aplus-ws-01',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Workshop 1: 6-Step Troubleshooting Methodology Log',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Complete a structured CompTIA 6-Step Troubleshooting Log for a finance workstation reporting random BSODs, loud chassis fan noise, and a S.M.A.R.T. predictive drive warning right after a RAM upgrade.',
      taskParts: [
        '(a) Record Step 1 discovery questions, recent hardware changes, and immediate data-backup actions before opening the chassis',
        '(b) Draft two ranked probable-cause theories covering unseated RAM/thermal paste versus imminent HDD failure and design non-destructive tests',
        '(c) Specify the repair plan, full-system verification checklist, preventive cooling measures, and ticket closure documentation',
      ],
      planningFrame: [
        'Step 1 Intake: Verify current backup of finance spreadsheets before running stress or disk diagnostics',
        'Step 2-3 Branch: Reseat matched dual-channel DIMMs, verify CPU heatsink contact/airflow, and inspect S.M.A.R.T. reallocated sectors',
        'Step 4-6 Closure: Clone/replace failing drive, run memory & thermal stability tests, confirm user sign-off, and archive root cause',
      ],
      successCriteria: [
        'Protects readable user data with a verified backup prior to intrusive hardware intervention',
        'Tests one isolated variable at a time and documents a fallback theory if initial RAM reseating does not stop crashes',
        'Includes Step 5 user-verified full functionality and preventive dust/thermal maintenance prior to Step 6 ticket documentation',
      ],
      sampleOutline: [
        '1. Identify & Backup: Copy user files to encrypted network share; confirm BSOD stop code and yesterday\'s RAM install.',
        '2. Theory & Test: Test RAM seating with Windows Memory Diagnostic; inspect S.M.A.R.T. status and CPU idle/load temperatures.',
        '3. Implement, Verify & Document: Replace failing drive with NVMe SSD, reseat matched DIMMs, clear blocked intake dust filter, verify 30-minute stability with user, and log ticket.',
      ],
      commonPitfalls: [
        'Running chkdsk /r or defragmentation on a failing S.M.A.R.T. hard drive before backing up user files',
        'Swapping RAM, PSU, and storage simultaneously without isolating which component failed',
        'Closing the help-desk ticket after POST without confirming full OS stability with the end user',
      ],
      references: unitReferences(2),
    },
    {
      id: 'aplus-ws-02',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Workshop 2: SOHO Router/Wi-Fi & Port Configuration Lab',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Design a hardened SOHO router, subnet, and Wi-Fi deployment blueprint for a 22-seat architecture studio requiring internal DHCP, isolated guest Wi-Fi, and a single secure port forward for an internal SFTP dropbox.',
      taskParts: [
        '(a) Select an appropriately sized RFC 1918 CIDR subnet (/26 or /24), DHCP scope exclusion range for static printers/servers, and non-overlapping 2.4/5 GHz channels',
        '(b) Configure wireless encryption (WPA3-SAE / WPA2-AES fallback), guest SSID isolation, and router attack-surface hardening (default login, WPS, UPnP, WAN admin)',
        '(c) Map the exact static LAN reservation and TCP port-forwarding rule without exposing unnecessary services in a DMZ',
      ],
      planningFrame: [
        'Addressing Plan: 192.168.40.0/26 (62 usable hosts); .1 gateway, .2-.15 static servers/printers, .16-.60 DHCP pool',
        'Wireless & Hardening: Dual-band WPA3-AES, channels 1/6/11 on 2.4 GHz, unique admin password, firmware patched, WPS/UPnP/WAN-mgmt OFF',
        'Service Exposure: Reserve 192.168.40.10 for SFTP host, forward TCP 22 only (or restrict source IP), keep DMZ disabled',
      ],
      successCriteria: [
        'Verifies subnet host capacity comfortably exceeds 22 seats plus printers and reserves static IPs outside the DHCP lease pool',
        'Enforces WPA3/WPA2-AES with Guest VLAN/SSID isolation while explicitly disabling WPS, UPnP, and remote WAN administration',
        'Avoids placing the server in an open DMZ and maps only the exact encrypted TCP port required',
      ],
      sampleOutline: [
        '1. LAN & DHCP: Assign 192.168.40.0/26 (62 usable hosts), gateway .1, static pool .2-.15, DHCP pool .16-.60, DNS forwarders set.',
        '2. Wi-Fi Security: Staff SSID on WPA3-Personal (AES), Guest SSID with client isolation, 2.4 GHz APs on channels 1 and 11, WPS/UPnP disabled.',
        '3. Port Rule & Validation: Static DHCP lease for SFTP server, single TCP 22 forward with key auth, verify guest cannot ping 192.168.40.10.',
      ],
      commonPitfalls: [
        'Overlapping static printer IPs inside the active DHCP dynamic lease pool causing IP conflicts',
        'Enabling DMZ hosting or UPnP instead of forwarding a single explicit TCP port',
        'Relying on hidden SSID or MAC filtering while leaving WEP/TKIP or WPS enabled',
      ],
      references: unitReferences(1),
    },
    {
      id: 'aplus-ws-03',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Workshop 3: Windows/Linux CLI & Malware Removal Checklist',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'Construct an actionable dual-OS command-line remediation playbook covering (1) a Windows 11 workstation exhibiting suspicious outbound connections and pop-ups, and (2) a Linux web-lab host with overly permissive script permissions.',
      taskParts: [
        '(a) Sequence the exact CompTIA 7-step malware removal actions on Windows including CLI inspection commands (netstat -ano, ipconfig /flushdns, DISM, sfc /scannow)',
        '(b) Specify how to disable System Restore prior to Safe Mode remediation, update definitions, clean threats, and restore clean snapshots',
        '(c) Write the exact Linux CLI commands to audit running processes, lock down /opt/scripts/backup.sh to owner rwx / group rx / other none, and apply security updates',
      ],
      planningFrame: [
        'Windows Containment: Confirm rogue PID via netstat -ano -> unplug Ethernet/Wi-Fi -> disable System Restore',
        'Windows Clean & Repair: Safe Mode scan with updated definitions -> DISM /RestoreHealth -> sfc /scannow -> re-enable Restore -> user coaching',
        'Linux Hardening: ps aux / ss -tulpn -> sudo chmod 750 /opt/scripts/backup.sh -> sudo chown root:ops -> sudo apt update && sudo apt upgrade',
      ],
      successCriteria: [
        'Quarantines the Windows endpoint from the LAN before scanning and disables System Restore prior to cleanup',
        'Pairs DISM component-store repair before sfc /scannow and re-enables System Restore with a clean point afterward',
        'Uses accurate Linux octal math (chmod 750) and separates ownership (chown) from permission bits (chmod)',
      ],
      sampleOutline: [
        '1. Triage & Quarantine: Capture netstat -ano output, physically disconnect Ethernet/Wi-Fi, turn off System Restore protection.',
        '2. Remediate & Verify: Boot Safe Mode, run offline/updated malware scan, repair OS integrity via DISM and sfc /scannow, patch Windows, re-enable Restore, coach user.',
        '3. Linux Lockdown: Run ss -tulpn to verify listening sockets, apply chmod 750 and chown root:ops on backup.sh, update packages via apt/dnf.',
      ],
      commonPitfalls: [
        'Running malware scans while the workstation remains connected to shared corporate SMB folders',
        'Forgetting to re-enable System Restore and create a clean baseline snapshot in Step 6',
        'Confusing chmod 777 or chown syntax when securing executable Linux maintenance scripts',
      ],
      references: unitReferences(4),
    },
    {
      id: 'aplus-ws-04',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Workshop 4: Change Management & ESD Safety Protocol',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 25,
      prompt: 'Draft a standard operating procedure (SOP) governing a weekend fleet SSD/RAM hardware upgrade for 18 clinical workstations, integrating formal Change Management, ESD/environmental safety, and NIST SP 800-88 media sanitization.',
      taskParts: [
        '(a) Define Change Management prerequisites: scope statement, risk analysis, CAB approval, off-hours maintenance window, and verified rollback plan',
        '(b) Establish bench ESD and physical safety controls (wrist strap, grounded mat, chassis discharge, PSU warning, ergonomic lifting, SDS/fire readiness)',
        '(c) Specify backup verification before swaps and distinct NIST SP 800-88 disposal methods for retired HDDs versus retired NVMe SSDs',
      ],
      planningFrame: [
        'Change Control: Submit ticket with 18 asset tags, 2-hour rollback image per PC, CAB sign-off, Saturday 20:00 window',
        'Lab Safety: Unplug AC and hold power button 10s; use ESD strap/mat on motherboards (never inside PSU); store components in anti-static bags',
        'Data & Sanitization: Verify Sunday/Friday full image backup first; HDDs -> overwrite/degauss/shred; SSDs -> NVMe Secure Erase or physical shred',
      ],
      successCriteria: [
        'Includes every mandatory Change Management artifact including CAB authorization and an executable rollback procedure',
        'Distinguishes safe ESD grounding on low-voltage system boards from high-voltage PSU hazards',
        'Applies technically valid media sanitization—explicitly forbidding magnetic degaussing on retired SSDs',
      ],
      sampleOutline: [
        '1. Pre-Change Gate: Verify 3-2-1 backup images, gain CAB sign-off, notify clinic leads of maintenance window, stage tested rollback clone.',
        '2. Safe Hardware Bench: Disconnect AC power, discharge capacitors, wear ESD wrist strap on grounded mat, install matched RAM & NVMe drives, verify POST/BIOS.',
        '3. Sanitization & Sign-off: Run NVMe Secure Erase + certificate of destruction on retired SSDs (degauss/shred HDDs), validate user apps, archive asset inventory.',
      ],
      commonPitfalls: [
        'Scheduling clinical hardware upgrades during active patient hours without CAB review or rollback images',
        'Attempting to sanitize retired NVMe SSDs by running them through a magnetic degausser',
        'Touching DIMM gold contacts without ESD grounding or opening sealed power supply enclosures',
      ],
      references: unitReferences(5),
    },
  ];

  // 5. Flashcards (20 — 1 per topic, every back >= 80c)
  const flashcardSpecs = [
    [1, 'Laptop display shows a very faint image under a flashlight, but external HDMI works cleanly. What failed?', 'The internal LCD backlight assembly or display power circuit failed; clean external HDMI confirms the GPU and motherboard are healthy.'],
    [1, 'What distinguishes NFC from Bluetooth for mobile device connectivity?', 'NFC operates within roughly 4 centimeters for tap-to-pay and quick pairing, whereas Bluetooth links audio and peripherals up to roughly 10 meters.'],
    [1, 'Which copper cabling grade and jacket type sustain 10 Gbps at 85 meters inside an HVAC air-return ceiling?', 'Plenum-rated (CMP) Cat 6A cabling sustains 10 Gbps across the full 100-meter Ethernet span while meeting low-smoke fire codes in air returns.'],
    [1, 'What does an IPv4 address of 169.254.x.x with no default gateway diagnose immediately?', 'Automatic Private IP Addressing (APIPA) assigned by the client OS because it could not reach a DHCP server to obtain a valid network lease.'],
    [2, 'What is the usable storage and drive-failure tolerance of four 4 TB disks in RAID 5 versus RAID 6?', 'RAID 5 yields (4 - 1) x 4 = 12 TB usable and survives 1 drive loss; RAID 6 yields (4 - 2) x 4 = 8 TB usable and survives 2 simultaneous losses.'],
    [2, 'How much AC wall power does a 90% efficient 80 Plus Gold PSU draw while supplying a 450 W DC load?', 'Divide DC load by efficiency: 450 W / 0.90 = 500 W AC drawn from the wall outlet, with the 50 W difference dissipated as heat.'],
    [2, 'What prerequisite in motherboard firmware is required to run 64-bit guest VMs on a hypervisor?', 'Hardware-assisted virtualization extensions—Intel VT-x or AMD-V—must be enabled inside the host system UEFI/BIOS firmware settings.'],
    [2, 'In what exact order do the six CompTIA troubleshooting steps execute?', '1. Identify the problem (back up first), 2. Establish theory, 3. Test theory, 4. Plan and implement, 5. Verify full functionality/prevent, 6. Document.'],
    [3, 'Why must a 4 TB internal hard drive be initialized as GPT instead of legacy MBR?', 'Legacy MBR caps addressable disk capacity at 2 TB and 4 primary partitions, whereas GPT supports disks far beyond 2 TB and up to 128 partitions under UEFI.'],
    [3, 'When should a technician run DISM /Online /Cleanup-Image /RestoreHealth alongside sfc /scannow?', 'Run DISM first whenever sfc /scannow reports unrepairable corrupt system files, because DISM repairs the underlying Windows component store image.'],
    [3, 'How does Windows calculate effective access when a remote user connects to an SMB folder with both Share and NTFS permissions?', 'Windows evaluates Share and NTFS permissions separately (explicit Deny wins in either) and applies the MOST RESTRICTIVE intersection over the network.'],
    [3, 'How do you translate Linux permission string rwxr-x--- into a chmod octal command?', 'Add r=4, w=2, x=1 per triad: Owner rwx = 7, Group r-x = 5, and Other --- = 0, producing chmod 750 on the target file or script.'],
    [4, 'Why is full-disk encryption (BitLocker or FileVault) essential in addition to a strong OS login password on laptops?', 'Without full-disk encryption, a thief can remove the SSD and read every file from another machine; encryption turns offline disk sectors into unreadable ciphertext.'],
    [4, 'Why should technicians disable WPS and UPnP when hardening a SOHO wireless router?', 'WPS exposes an 8-digit PIN brute-force bypass against strong Wi-Fi passphrases, while UPnP allows internal malware to open inbound firewall ports silently.'],
    [4, 'How do smishing, vishing, and spear phishing differ as social-engineering vectors?', 'Smishing uses deceptive SMS text messages, vishing uses fraudulent voice phone calls, and spear phishing sends tailored emails targeting specific personnel.'],
    [4, 'Why can magnetic degaussers sanitize retired HDDs but NEVER sanitize retired SSDs?', 'Degaussers scramble magnetic domains on spinning HDD platters, whereas SSDs store charge in solid-state NAND flash cells requiring Secure Erase or physical shredding.'],
    [5, 'What is the fastest non-destructive fix when a Windows desktop BSODs right after a driver update?', 'Boot into Windows Safe Mode, open Device Manager, and execute Roll Back Driver on the updated device before inspecting Event Viewer logs.'],
    [5, 'How should a technician handle a smartphone whose display is lifting due to a swollen lithium-ion battery?', 'Unplug and power off the device immediately, avoid pressing or puncturing the chassis, and isolate it for certified hazardous-waste battery disposal.'],
    [5, 'How many backup sets are required to restore a Thursday crash under Differential versus Incremental schedules after a Sunday full?', 'Differential needs only 2 sets (Sunday full + Wednesday differential), whereas Incremental requires Sunday full plus Monday, Tuesday, and Wednesday sets in order.'],
    [5, 'What must a technician do immediately upon encountering illegal material on a corporate device during a repair?', 'Stop modifying the system, preserve forensic evidence, document chain of custody, maintain strict confidentiality, and escalate immediately to management/legal.'],
  ];
  const flashcards = flashcardSpecs.map(([u, front, back], idx) => ({
    id: `aplus-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(u),
    chapterId: chId(u),
    topicId: TOPIC_SPECS[idx].id,
    front,
    back,
    references: unitReferences(u),
  }));

  // 6. Memory Aids (5 — 1 per domain)
  const memoryAids = [
    {
      id: 'aplus-ma-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: '1-6-11 & APIPA-Gateway-DNS Triage Mnemonic',
      mnemonic: '1-6-11 Keep Wi-Fi Clean; 169 Means DHCP Scene',
      explanation: 'Lock 2.4 GHz access points strictly to channels 1, 6, and 11; on client connectivity failures, check 169.254.x.x (DHCP) -> Gateway ping -> Numeric IP ping -> DNS lookup in strict order.',
      references: unitReferences(1),
    },
    {
      id: 'aplus-ma-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Laser Printer 7-Step Electrophotographic (EP) Acronym',
      mnemonic: 'People Can Easily Detect Toner Fusing Cleanly',
      explanation: 'Processing, Charging, Exposing, Developing, Transferring, Fusing, Cleaning—recall immediately that smudging toner means Step 6 (Fusing) failed and ghosting means Step 7 (Cleaning) or drum wear.',
      references: unitReferences(2),
    },
    {
      id: 'aplus-ma-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Linux Octal Permissions & Windows Share/NTFS Rule',
      mnemonic: '4-2-1 Read-Write-Run; Share Meets NTFS, Strictest Won',
      explanation: 'Compute Linux chmod digits cleanly from r=4, w=2, x=1 per Owner/Group/Other triad, and remember remote Windows SMB folder access always takes the more restrictive of Share and NTFS.',
      references: unitReferences(3),
    },
    {
      id: 'aplus-ma-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'CompTIA 7-Step Malware Removal Acronym',
      mnemonic: 'I Quietly Disable Rogue Software Every Evening',
      explanation: 'Investigate -> Quarantine -> Disable System Restore -> Remediate (Safe Mode/Updated defs) -> Schedule/Update -> Enable System Restore -> Educate user.',
      references: unitReferences(4),
    },
    {
      id: 'aplus-ma-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'CompTIA 6-Step Troubleshooting & 3-2-1 Backup Rule',
      mnemonic: 'I Think Tests Plan Verified Docs; 3-2-1 Keeps Data Locked',
      explanation: 'Identify (Backup) -> Theory -> Test -> Plan/Implement -> Verify/Prevent -> Document; preserve 3 data copies across 2 media types with 1 offsite/immutable copy.',
      references: unitReferences(5),
    },
  ];

  // 7. Topic Diagnostic Routes (20 — 1 per topic)
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const u = t.unit;
    const ch = chapters[u - 1];
    const sec = ch.sections[t.sec];
    const relatedItems = items.filter((it) => it.topicIds.includes(t.id)).map((it) => it.id);
    return {
      id: `aplus-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unitId(u),
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      itemIds: relatedItems,
      recommendedCheckId: ch.knowledgeChecks[t.sec].id,
      references: unitReferences(u),
    };
  });

  // 8. Study Session Plans (10 — 2 per domain)
  const studySessionPlans = [
    { id: 'aplus-sess-01', title: 'Session 1: Core 1 Laptop Hardware, Displays & Mobile MDM', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 45, itemIds: items.slice(0, 26).map((i) => i.id) },
    { id: 'aplus-sess-02', title: 'Session 2: Core 1 Ports, Cabling, Subnetting & SOHO Wi-Fi', domainIds: [unitId(1)], chapterIds: [chId(1)], durationMinutes: 50, itemIds: items.slice(26, 55).map((i) => i.id) },
    { id: 'aplus-sess-03', title: 'Session 3: Core 1 Motherboards, RAM, RAID & Power/Printers', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 50, itemIds: items.slice(55, 84).map((i) => i.id) },
    { id: 'aplus-sess-04', title: 'Session 4: Core 1 Virtualization, Cloud & 6-Step Diagnostics', domainIds: [unitId(2)], chapterIds: [chId(2)], durationMinutes: 50, itemIds: items.slice(84, 110).map((i) => i.id) },
    { id: 'aplus-sess-05', title: 'Session 5: Core 2 Windows Editions, GPT/NTFS & CLI Utilities', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 45, itemIds: items.slice(110, 131).map((i) => i.id) },
    { id: 'aplus-sess-06', title: 'Session 6: Core 2 AD/GPO, Share+NTFS, macOS & Linux CLI', domainIds: [unitId(3)], chapterIds: [chId(3)], durationMinutes: 45, itemIds: items.slice(131, 150).map((i) => i.id) },
    { id: 'aplus-sess-07', title: 'Session 7: Core 2 Physical Controls, BitLocker & SOHO Wi-Fi', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 40, itemIds: items.slice(150, 168).map((i) => i.id) },
    { id: 'aplus-sess-08', title: 'Session 8: Core 2 Malware, Social Engineering & 7-Step Removal', domainIds: [unitId(4)], chapterIds: [chId(4)], durationMinutes: 40, itemIds: items.slice(168, 185).map((i) => i.id) },
    { id: 'aplus-sess-09', title: 'Session 9: Core 2 Windows BSOD/Boot & Mobile OS Recovery', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 40, itemIds: items.slice(185, 202).map((i) => i.id) },
    { id: 'aplus-sess-10', title: 'Session 10: Core 2 Change Control, Backups, ESD & Scripting', domainIds: [unitId(5)], chapterIds: [chId(5)], durationMinutes: 40, itemIds: items.slice(202, 220).map((i) => i.id) },
  ];

  // 9. Spaced Review Plans (5 — 1 per domain)
  const spacedReviewPlans = APLUS_UNITS.map((u, idx) => ({
    id: `aplus-spaced-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review: ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 10. Unit Review Routes (5 — 1 per domain)
  const unitReviewRoutes = APLUS_UNITS.map((u, idx) => ({
    id: `aplus-unit-route-0${idx + 1}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `Complete ${u.shortLabel} Mastery Route`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    workshopId: constructedResponseWorkshops[idx === 0 ? 1 : idx === 1 ? 0 : idx === 2 || idx === 3 ? 2 : 3].id,
    itemIds: items.filter((i) => i.domainId === u.id).map((i) => i.id),
  }));

  // 11. Review Ladders (3)
  const reviewLadders = [
    {
      id: 'aplus-ladder-01',
      title: 'Tier 1 — Core Hardware, Ports, OS Commands & Safety Recall',
      difficultyFilter: 'foundational',
      itemIds: items.filter((i) => i.difficulty === 'foundational').map((i) => i.id),
    },
    {
      id: 'aplus-ladder-02',
      title: 'Tier 2 — Applied RAID/Subnet Math, CLI Triage & SOHO Hardening',
      difficultyFilter: 'intermediate',
      itemIds: items.filter((i) => i.difficulty === 'intermediate').map((i) => i.id),
    },
    {
      id: 'aplus-ladder-03',
      title: 'Tier 3 — Complex Multi-Symptom Troubleshooting & Enterprise Operations',
      difficultyFilter: 'advanced',
      itemIds: items.filter((i) => i.difficulty === 'advanced').map((i) => i.id),
    },
  ];

  // 12. Timed Practice Forms (3 — mirroring official 90-min Core 1 & Core 2 exams)
  const practiceForms = [
    {
      id: 'aplus-form-01',
      title: 'Timed CompTIA A+ Core 1 Simulation (90 Items — 90 min)',
      timedMinutes: 90,
      officialExam: false,
      itemIds: items.slice(0, 90).map((i) => i.id),
    },
    {
      id: 'aplus-form-02',
      title: 'Timed CompTIA A+ Core 2 Simulation (90 Items — 90 min)',
      timedMinutes: 90,
      officialExam: false,
      itemIds: items.slice(110, 200).map((i) => i.id),
    },
    {
      id: 'aplus-form-03',
      title: 'Timed Combined Core 1 + Core 2 Troubleshooting Capstone (40 Items — 45 min)',
      timedMinutes: 45,
      officialExam: false,
      itemIds: [...items.slice(90, 110), ...items.slice(200, 220)].map((i) => i.id),
    },
  ];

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

module.exports = { buildAplusStudyLayers };
