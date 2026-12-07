'use strict';

// Study Layers for CompTIA Server+ (SK0-005) (`comptia-server-plus-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored Server+ workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { SRV_UNITS, SRV_TOPICS } = require('./comptia_server_plus_blueprint.cjs');

function buildSrvStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'srv-qr-01',
      unitId: SRV_UNITS[0].id,
      title: 'D1 Quick Reference: 42U Racks, Dual-PDU/UPS/BTU Math, NUMA/ECC, SAN/NAS & RAID/Redfish',
      formulas: [
        '42U Rack Elevation: 1U = 1.75 in (42U = 73.5 in)  |  Remaining U = 42 - Sum(Count x U-Height)  |  Always check total kg <= static limit',
        'Power & Thermal: UPS Watts = VA x PF  |  Continuous Circuit = V x A x 0.80  |  BTU/hr = Watts x 3.412  |  Cooling Tons = BTU/hr / 12,000',
        'PSU & Dual-PDU Redundancy: N+1 = (N-1) x W  |  N+N = (N/2) x W  |  Dual A/B PDU normal load MUST stay <= 50% per feed',
        'RAID Usable (Active N = Drives - HotSpares): RAID 0 = NxS  |  RAID 1/10 = (N/2)xS  |  RAID 5 = (N-1)xS  |  RAID 6 = (N-2)xS',
      ],
      decisionRules: [
        'Mount heavy UPS/4U storage at the bottom of the rack, seal unused U-slots with blanking panels, use Zero-U rear vertical PDUs, and ground with an ESD strap before opening covers.',
        'Populate ECC RDIMMs/LRDIMMs symmetrically across multi-socket NUMA channels; choose LRDIMMs for peak rank capacity and Memory Mirroring (50% RAM) for full DIMM-loss uptime.',
        'Use SAS/NVMe for enterprise IOPS (SATA works on SAS bays, never the reverse); pair block-level SAN (FC WWN/Zoning/LUN Masking or iSCSI IQN/Mutual CHAP/MTU 9000) with MPIO; isolate Redfish HTTPS BMC ports on a dedicated management VLAN.',
      ],
      cautions: [
        'Never load dual A/B PDUs above 50% each during normal operation—losing Feed A doubles Feed B above 100% and trips the breaker.',
        'RAID 10 is guaranteed to survive only 1 arbitrary drive loss (losing both drives in one mirror pair kills the array); RAID is availability, NEVER a backup.',
      ],
    },
    {
      id: 'srv-qr-02',
      unitId: SRV_UNITS[1].id,
      title: 'D2 Quick Reference: PXE/GPT Provisioning, Core Roles, Virtualization, Quorum/LACP & Automation',
      formulas: [
        'Cluster Majority Quorum: Required Votes = floor(N / 2) + 1  (3->2 [tol 1], 4->3 [tol 1], 5->3 [tol 2], 7->4 [tol 3])',
        'LACP 802.3ad NIC Teaming: Aggregate = Links x LinkSpeed (4 x 10G = 40 Gbps multi-flow)  |  Single TCP Flow Cap = 1 x LinkSpeed (10 Gbps)',
        'vCPU Overcommitment Ratio: Ratio = Total Allocated vCPUs / Total Physical CPU Cores (e.g., 144 vCPUs / 48 pCPUs = 3:1)',
        'Standard Infrastructure Ports & Timing: SSH TCP/22  |  RDP TCP/3389  |  LDAPS TCP/636  |  Kerberos Max Clock Skew = 5 min (NTP)',
      ],
      decisionRules: [
        'Use UEFI + GPT + FAT32 ESP for >2 TB disks, PXE/UEFI HTTP Boot + IP Helper across VLANs, Kickstart (RHEL) / Preseed (Ubuntu) / unattend.xml (Windows), Sysprep on Windows templates, and truncate /etc/machine-id on Linux templates.',
        'Enforce strictest(SMB Share, NTFS) on Windows shares, root_squash on NFSv4, SNMPv3 authPriv, DNS SRV + DNSSEC, RODCs in unguarded branches, and PDC Emulator external NTP sync.',
        'Use Type 1 hypervisors, Anti-Affinity for redundant VMs, EVC for mixed-CPU live migration, persistent volumes for stateful containers, 2-node Witness + STONITH fencing, VRRP + L7 /healthz probes, and idempotent Ansible/Git/staged patching.',
      ],
      cautions: [
        'VM snapshots are short-lived delta files, NEVER long-term backups—forgotten snapshots bloat datastores and cripple storage I/O.',
        'Leaving /etc/machine-id populated inside a Linux golden VM template causes every clone to claim the exact same DHCPv4 lease.',
      ],
    },
    {
      id: 'srv-qr-03',
      unitId: SRV_UNITS[2].id,
      title: 'D3 Quick Reference: Physical Security, OS Hardening, IAM/Crypto, NIST SP 800-88 & Backup/DR Math',
      formulas: [
        'Restore Chain Count (d days after Sunday Full): Full = 1  |  Differential = 2 (Full + latest Diff)  |  Incremental = 1 + d',
        'Weekly Backup Footprint: Incremental = F + d*Delta  |  Differential = F + Delta * d*(d+1)/2  |  Daily Full = F * (1 + d)',
        'NIST SP 800-34 Continuity Budget: RTO + WRT <= MTD  (e.g., MTD 240 min - WRT 60 min -> Max RTO = 180 min)',
        'CISA 3-2-1-1-0 Backup Rule: 3 Copies  |  2 Media Types  |  1 Off-Site  |  1 Offline/Immutable (Off-AD + MFA)  |  0 Restore Errors',
      ],
      decisionRules: [
        'Layer physical controls: mantraps + badge/biometric MFA (strict threshold -> FAR down, FRR up) + slab-to-slab cages + rack locks + chassis intrusion switches + clean-agent gas + fail-safe egress doors.',
        'Harden firmware and OS: UEFI Secure Boot + TPM 2.0 + signed BMC/BIOS updates + CIS baselines + host firewalls (east-west) + SELinux Enforcing / AppArmor + /tmp noexec,nosuid,nodev + FIM + WDAC/AppLocker.',
        'Secure identities & disposal: RBAC + PAM JIT + Windows LAPS + gMSA + SSH keys + TLS 1.2/1.3 SAN/mTLS + BitLocker/LUKS + NBDE; apply Legal Hold over purges, NIST Purge Cryptographic Erase on working SEDs/SSDs, physical Destroy on dead SSDs, and wipe BMC NVRAM.',
      ],
      cautions: [
        'Magnetic degaussing does NOTHING to NAND flash SSDs and permanently destroys spinning HDD servo tracks—never degauss SSDs.',
        'Never join primary backup repositories to the production Active Directory domain without off-domain MFA and WORM immutability.',
      ],
    },
    {
      id: 'srv-qr-04',
      unitId: SRV_UNITS[3].id,
      title: 'D4 Quick Reference: 6-Step Methodology, Hardware/RAID Triage, Network CLI & OS Bottlenecks',
      formulas: [
        'CompTIA 6-Step Cycle: 1-Identify (Scope/Changes/Backup) -> 2-Theory -> 3-Test (1 Var; loop if false) -> 4-Plan/CAB/Rollback -> 5-Verify Full -> 6-Document',
        'RFC 4632 CIDR Usable Hosts: 2^(32 - p) - 2  (/24 = 254  |  /25 = 126  |  /26 = 62  |  /27 = 30  |  /28 = 14  |  /29 = 6  |  /30 = 2)',
        'Jumbo Frame MTU 9000 Path Probe: ping -M do -s 8972 <target>  (8972 payload + 20 IPv4 + 8 ICMP = 9000 bytes exact)',
        'Linux Load Average & Bottleneck Fingerprints: Load >> Cores + %us -> CPU  |  %st high -> VM Host Steal  |  vmstat si/so -> Swap Thrash  |  iostat await/util -> Disk',
      ],
      decisionRules: [
        'Check BMC SEL and POST beep/LED codes first; schedule swap on rising Correctable ECC SBEs; expect instant MCE panic/BSOD on Uncorrectable MBEs; check cord/PDU first on PSU Input Lost; replace CR2032 on clock reset.',
        'Diagnose storage cleanly: dead RAID BBU -> Write-Through (-70% writes); FC green + 0 LUNs -> LUN Masking; duplicate SAN disk -> MPIO; df -i 100% -> inodes; rm did not free space -> lsof +L1; run fsck strictly UNMOUNTED.',
        'Isolate networks & OS faults: Half-Duplex -> Auto both ends; remote refused + local works -> bound 127.0.0.1 (ss -tulnp); tcpdump SYN + no SYN-ACK -> local firewall DROP; panic -> GRUB2 prior kernel + kdump; Z state -> restart PPID; D state -> fix stuck NFS/storage.',
      ],
      cautions: [
        'NEVER initialize a new RAID array after pulling a wrong healthy drive or run mkfs after growing a SAN LUN—both destroy production data.',
        'Sending kill -9 directly to Z (Zombie) or D (Uninterruptible Sleep) PIDs never clears them—address the parent PPID (Z) or blocked storage/NFS server (D).',
      ],
    },
  ];

  const glossary = [
    { term: 'Rack Unit (1U / 42U EIA-310)', definition: 'Standardized 19-inch cabinet vertical increment equal to 1.75 inches (44.45 mm), giving a full 42U enclosure 73.5 inches of usable mounting elevation.', unitId: SRV_UNITS[0].id },
    { term: 'Blanking Panel & Zero-U PDU', definition: 'Blanking panels seal unused front rack U-slots to stop hot-air bypass recirculation; Zero-U PDUs mount vertically on rear posts using zero U-space.', unitId: SRV_UNITS[0].id },
    { term: 'Online Double-Conversion UPS & Power Factor', definition: 'UPS topology delivering 0 ms transfer time via continuous AC-DC-AC conversion; usable real output equals apparent VA multiplied by Power Factor.', unitId: SRV_UNITS[0].id },
    { term: 'BTU/hr & Refrigeration Cooling Ton', definition: 'Thermal conversion metrics where 1 watt generates 3.412 BTU/hr of heat and 1 cooling ton of HVAC capacity removes 12,000 BTU/hr.', unitId: SRV_UNITS[0].id },
    { term: 'NUMA & ECC RDIMM / LRDIMM', definition: 'Non-Uniform Memory Access wires local ECC memory directly to each CPU socket; LRDIMMs buffer both control and data lines for peak enterprise RAM density.', unitId: SRV_UNITS[0].id },
    { term: 'SAN (Fibre Channel / iSCSI) vs. NAS (SMB / NFS)', definition: 'SANs present raw block-level LUNs over Fibre Channel (WWN) or Ethernet iSCSI (IQN); NAS appliances serve pre-formatted file-level shares via SMB or NFS.', unitId: SRV_UNITS[0].id },
    { term: 'Multipath I/O (MPIO / DM-Multipath)', definition: 'OS storage layer merging redundant HBA or iSCSI paths to the same LUN into one fault-tolerant, load-balanced block device without duplicate-disk corruption.', unitId: SRV_UNITS[0].id },
    { term: 'RAID 0, 1, 5, 6, 10 & Hot Spare', definition: 'Disk array topologies trading capacity, write speed, and fault tolerance (subtracting hot spares first); RAID protects against disk failure, never replacing backups.', unitId: SRV_UNITS[0].id },
    { term: 'Out-of-Band BMC (IPMI / iDRAC / iLO / Redfish)', definition: 'Independent standby-powered server management controller offering remote KVM, virtual ISO mounting, SEL logs, and TLS-secured Redfish HTTPS APIs.', unitId: SRV_UNITS[0].id },
    { term: 'PXE / UEFI HTTP Boot & Kickstart / Preseed', definition: 'Network bare-metal OS provisioning protocols paired with DHCP IP Helper and unattended answer files (Kickstart for RHEL, Preseed for Debian/Ubuntu, unattend.xml for Windows).', unitId: SRV_UNITS[1].id },
    { term: 'UEFI GPT & EFI System Partition (ESP)', definition: 'Modern 64-bit partition table breaking legacy MBR 2 TB and 4-partition ceilings, paired with a FAT32 ESP storing signed .efi bootloaders.', unitId: SRV_UNITS[1].id },
    { term: 'Sysprep & /etc/machine-id Generalization', definition: 'Template hygiene steps stripping Windows SIDs (sysprep /generalize) and Linux machine IDs/SSH host keys so cloned VMs avoid AD and DHCP lease collisions.', unitId: SRV_UNITS[1].id },
    { term: 'NTP Stratum & Kerberos Clock Skew', definition: 'Hierarchical RFC 5905 time sync anchored at Stratum 0/1 clocks (and AD PDC Emulator); Kerberos rejects authentication tickets beyond 5 minutes of skew.', unitId: SRV_UNITS[1].id },
    { term: 'Memory Ballooning & CPU Ready / Steal (%st)', definition: 'Hypervisor memory reclamation driver cooperating with guest tools; CPU Ready (host) and %st (guest) reveal vCPU scheduling contention on oversubscribed hosts.', unitId: SRV_UNITS[1].id },
    { term: 'VM Anti-Affinity & EVC CPU Masking', definition: 'Cluster policies keeping redundant VMs on separate physical hosts (Anti-Affinity) and harmonizing CPU flags across generations for zero-downtime Live Migration (EVC).', unitId: SRV_UNITS[1].id },
    { term: 'Cluster Quorum & STONITH Fencing', definition: 'Majority vote threshold floor(N/2)+1 paired with odd nodes/witnesses and out-of-band power-off fencing (STONITH) to stop split-brain shared-disk corruption.', unitId: SRV_UNITS[1].id },
    { term: 'LACP 802.3ad & VRRP (Keepalived)', definition: 'IEEE 802.3ad aggregates multiple NICs across MLAG switches (capping single flows to one link); VRRP floats a redundant Virtual IP across active/standby load balancers.', unitId: SRV_UNITS[1].id },
    { term: 'Idempotency & Agentless Ansible', definition: 'Automation property guaranteeing repeated runs converge identically to desired state; Ansible enforces configs agentlessly over SSH and WinRM.', unitId: SRV_UNITS[1].id },
    { term: 'Mantrap Vestibule, Fail-Safe & Fail-Secure Locks', definition: 'Interlocking dual-door entryway stopping tailgating; fail-safe doors unlock on power loss for human egress while fail-secure locks stay latched to protect vaults.', unitId: SRV_UNITS[2].id },
    { term: 'UEFI Secure Boot, TPM 2.0 & SELinux / AppArmor', definition: 'Cryptographic boot-chain signature validation (Secure Boot), silicon key/PCR storage (TPM 2.0), and Linux Mandatory Access Control daemon confinement (SELinux/AppArmor).', unitId: SRV_UNITS[2].id },
    { term: 'PAM (JIT), Windows LAPS & gMSA', definition: 'Privileged Access Management brokers temporary MFA elevation; LAPS randomizes unique per-host local Admin passwords; gMSA auto-rotates Windows service passwords.', unitId: SRV_UNITS[2].id },
    { term: 'Mutual TLS (mTLS) & SAN X.509 Extension', definition: 'Bidirectional certificate authentication verifying both client and server identities in TLS 1.3; Subject Alternative Name lists valid multi-domain FQDNs cleanly.', unitId: SRV_UNITS[2].id },
    { term: 'LUKS / BitLocker & NBDE (Clevis + Tang)', definition: 'OS full-disk encryption protecting storage at rest; Network-Bound Disk Encryption unlocks headless datacenter servers automatically inside the trusted LAN.', unitId: SRV_UNITS[2].id },
    { term: 'NIST SP 800-88 (Clear / Purge / Destroy) & Cryptographic Erase', definition: 'Media sanitization tiers from logical overwrite (Clear) to key destruction/NVMe Sanitize/magnetic degauss (Purge) and physical shredding (Destroy, required for dead SSDs).', unitId: SRV_UNITS[2].id },
    { term: 'Legal Hold & CISA 3-2-1-1-0 Backup Rule', definition: 'Litigation notice suspending routine deletion; 3-2-1-1-0 requires 3 copies, 2 media, 1 offsite, 1 offline/immutable off-domain copy, and 0 verified restore errors.', unitId: SRV_UNITS[2].id },
    { term: 'RPO, RTO, WRT & MTD Continuity Budget', definition: 'Maximum acceptable data loss (RPO), infrastructure restore target (RTO), validation time (WRT), and Maximum Tolerable Downtime governed by RTO + WRT <= MTD.', unitId: SRV_UNITS[2].id },
    { term: 'Correctable ECC SBE vs. Uncorrectable MBE (MCE)', definition: 'Rising Single-Bit ECC bursts predict failing DIMMs for scheduled replacement; Uncorrectable Multi-Bit errors trigger immediate Machine Check Exception halts.', unitId: SRV_UNITS[3].id },
    { term: 'RAID Write-Through Fallback & LUN Masking', definition: 'Failed RAID cache batteries drop controllers from Write-Back to slow Write-Through mode; array LUN Masking maps host HBA WWNs to authorized block volumes.', unitId: SRV_UNITS[3].id },
    { term: 'Inode Exhaustion (`df -i`) & Open Deleted FD (`lsof +L1`)', definition: 'Two Linux phantom disk-full causes: exhausting 100% of filesystem inodes with tiny files, or deleting a giant log file still held open by a running daemon.', unitId: SRV_UNITS[3].id },
    { term: 'Zombie (`Z`) vs. Uninterruptible Sleep (`D`) & `kdump`', definition: 'Dead Z processes await parent PPID reaping; D-state processes block inside kernel storage/NFS I/O; kdump captures vmcore crash dumps automatically on kernel panic.', unitId: SRV_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'srv-pb-01',
      unitId: SRV_UNITS[0].id,
      title: 'Eliminating Dual-PDU 50% Overload Traps, UPS VA vs. Watts Confusion & BTU/Ton Conversions',
      misconception: 'Assuming 60% load on dual A/B PDUs is safe, equating UPS VA directly with real watts, or omitting the 80% electrical circuit derating factor.',
      remediationSteps: [
        'Cap normal load on every dual-feed A/B PDU strictly at <= 50% of its continuous derated wattage (V x A x 0.80) so losing Feed A never pushes Feed B past 100%.',
        'Convert apparent UPS capacity using Watts = VA x Power Factor (e.g., 5,000 VA x 0.90 = 4,500 W) and select Online Double-Conversion UPS for 0 ms transfer.',
        'Compute datacenter cooling loads cleanly with BTU/hr = Watts x 3.412 and Cooling Tons = BTU/hr / 12,000, while placing heavy UPS/storage at the bottom of 42U racks with blanking panels.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 4)],
    },
    {
      id: 'srv-pb-02',
      unitId: SRV_UNITS[0].id,
      title: 'Separating RAID 5/6/10 Hot-Spare Formulas, SAS/SATA Compatibility & SAN Zoning vs. LUN Masking',
      misconception: 'Counting hot spares inside usable RAID space, thinking RAID 10 guarantees survival of any 2 drives, or confusing Fibre Channel switch Zoning with array LUN Masking.',
      remediationSteps: [
        'Always subtract dedicated hot spares BEFORE computing RAID capacity: RAID 5 = (N-1)S (1 tol), RAID 6 = (N-2)S (2 tol), RAID 10 = (N/2)S (min 1 tol, fast OLTP writes).',
        'Remember SATA drives work on SAS backplanes (never the reverse), NVMe runs natively over PCIe with 64K queues, and dual SAN paths ALWAYS require MPIO / DM-Multipath.',
        'Isolate Redfish HTTPS BMC ports on a dedicated management VLAN rather than sharing production LOM ports, and separate switch Zoning (port visibility) from array LUN Masking (volume authorization).',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 1), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 3)],
    },
    {
      id: 'srv-pb-03',
      unitId: SRV_UNITS[1].id,
      title: 'Fixing Golden Template Collisions, SMB/NTFS Intersection, VM Snapshot Bloat & LACP/Quorum Myths',
      misconception: 'Cloning Linux VMs with populated /etc/machine-id, expecting NTFS Modify to override Read-only SMB shares, treating VM snapshots as backups, or expecting 40 Gbps single TCP flows on 4x10G LACP.',
      remediationSteps: [
        'Run sysprep /generalize on Windows templates and clear SSH host keys + truncate /etc/machine-id on Linux templates; use UEFI/GPT for disks > 2 TB and isolate /var/log + /tmp on LVM.',
        'Remember network Windows file access enforces the strictest intersection of SMB Share and NTFS permissions, NTP skew > 5 min breaks Kerberos, and NFS exports need root_squash.',
        'Size clusters with odd voting nodes (floor(N/2)+1; add a Witness + STONITH on 2-node clusters), apply Anti-Affinity for HA VMs, commit snapshots rapidly, and recall LACP hashes per flow (10G max per single TCP stream).',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 1), ...byTopic('2.3').slice(0, 1), ...byTopic('2.4').slice(0, 2)],
    },
    {
      id: 'srv-pb-04',
      unitId: SRV_UNITS[2].id,
      title: 'Untangling Fail-Safe vs. Fail-Secure Locks, SELinux Permissive vs. Disabled & SSD Sanitization Rules',
      misconception: 'Inverting fail-safe and fail-secure doors, leaving SELinux Disabled instead of fixing labels in Permissive mode, or degaussing retired NVMe SSDs.',
      remediationSteps: [
        'Anchor door safety: fail-SAFE = human SAFEty (unlocks on power loss for egress); fail-SECURE = asset SECURity (stays locked). Pair mantraps, badge+biometric MFA, slab-to-slab cages, and clean-agent fire gas.',
        'Keep host firewalls active for east-west defense, use SELinux Permissive temporarily to read AVC audit logs before returning to Enforcing, mount /tmp noexec,nosuid,nodev, and validate sshd -t before closing SSH.',
        'Follow NIST SP 800-88 strictly: NEVER degauss NAND SSDs (use Cryptographic Erase / NVMe Sanitize Purge for working SSDs, physical Destroy shredding for dead SSDs), honor Legal Holds immediately, and factory-wipe BMC/switch NVRAM.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.4').slice(0, 2)],
    },
    {
      id: 'srv-pb-05',
      unitId: SRV_UNITS[2].id,
      title: 'Mastering Incremental vs. Differential Backup Chains, 3-2-1-1-0 Ransomware Defense & RTO + WRT <= MTD',
      misconception: 'Confusing Incremental (1+d sets) with Differential (2 sets), joining backup NAS boxes to production Active Directory, or forgetting WRT inside MTD budgets.',
      remediationSteps: [
        'Compute weekly backup math cleanly: Incremental minimizes storage (F + d*Delta) yet requires 1+d sequential restore sets; Differential uses more cumulative storage (F + Delta*d(d+1)/2) yet restores in exactly 2 sets.',
        'Enforce CISA 3-2-1-1-0 with off-domain credentials, MFA, WORM immutability or offline air-gapping, VSS quiescing for live SQL/AD, and scheduled isolated restore drills.',
        'Budget continuity using RTO + WRT <= MTD, recognize synchronous replication RPO=0 distance limits (~50-100 km fiber latency), and match Cold/Warm/Hot DR sites to target RTO.',
      ],
      practiceItemIds: [...byTopic('3.3').slice(0, 2), ...byTopic('3.5').slice(0, 4)],
    },
    {
      id: 'srv-pb-06',
      unitId: SRV_UNITS[3].id,
      title: 'Solving Phantom Disk-Full Errors, Dead RAID BBU Slowdowns, tcpdump Firewall Fingerprints & Z vs. D States',
      misconception: 'Ignoring rising Correctable ECC bursts, formatting offline RAIDs, blaming routers when tcpdump sees SYN on eth0, or running kill -9 on Z/D PIDs.',
      remediationSteps: [
        'Read BMC SEL + POST codes first, schedule DIMM replacement on accelerating Correctable ECC SBE bursts, and check Write-Through cache battery failure whenever healthy RAID arrays lose 70% random write speed.',
        'Distinguish df -i 100% (inode exhaustion) from lsof +L1 (deleted open log handle), run fsck strictly UNMOUNTED, and expand OS partitions + xfs_growfs after growing SAN LUNs.',
        'Use tcpdump SYN + no SYN-ACK to prove local host firewall drops, ss -tulnp to spot 127.0.0.1 bindings, ping -M do -s 8972 for MTU 9000 checks, GRUB2 prior kernel for panics, %st for host CPU steal, PPID restart for Z zombies, and NAS recovery for D-state tasks.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 1), ...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'srv-ws-01-rack-power-btu-raid-design',
      title: 'Workshop 1: 42U Cabinet Layout, Dual-PDU Failover, UPS/BTU Cooling Math & RAID 6/10 Storage Design',
      chapterId: 'srv-ch-01',
      unitId: SRV_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are commissioning a new 42U datacenter cabinet (1,000 kg static rating) containing twelve 2U hosts (25 kg each), two 1U switches (10 kg each), two 2U UPS shelves (50 kg each), and a proposed 10U blade enclosure (180 kg): (1) calculate exact U-space remaining and total cabinet weight, specify vertical mounting order, and identify passive airflow accessories; (2) the cabinet draws 6,000 W across two 5,000 W A/B PDUs (60% load each normally)—diagnose the failover risk, verify real watts on a 5,000 VA (0.90 PF) UPS, and compute heat output in BTU/hr and cooling tons for a 10,000 W adjacent rack; (3) calculate total ECC RAM for dual-socket, 8-channel, 2DPC 64 GB hosts; and (4) size usable capacity for twelve 6 TB disks in RAID 6 with 2 hot spares vs. eight 4 TB NVMe drives in RAID 10, plus specify secure out-of-band management.',
      stimulus: '42U Rem=2U & 600kg<=1000kg | Dual PDU 60%->120% trip + UPS 5000*0.9=4500W + 10kW=34120 BTU/hr=2.843 tons | ECC 2x8x2x64=2048GB | RAID6 (10-2)*6=48TB vs RAID10 4*4=16TB + Redfish VLAN.',
      taskParts: [
        'Calculate remaining U-space (`2U`) and total equipment weight (`600 kg`), justify bottom-heavy placement, Zero-U vertical PDUs, and blanking panels.',
        'Diagnose the 60%-per-feed dual-PDU overload failure (`120%` on Feed A loss), compute `4,500 W` real UPS capacity, and calculate `34,120 BTU/hr` / `2.843 tons` cooling load for a 10 kW rack.',
        'Calculate `2,048 GB` symmetric ECC RAM, `48 TB` RAID 6 (with 2 hot spares) and `16 TB` RAID 10 usable storage, and design isolated DMTF Redfish out-of-band management.',
      ],
      planningFrame: [
        { step: '1. Rack Elevation, Mass & Airflow', guidance: 'Sum U-heights: `12×2U (24U) + 2×1U (2U) + 2×2U (4U) + 10U = 40U`, leaving **`2U` free** in a 42U cabinet. Sum mass: `12×25 (300) + 2×10 (20) + 2×50 (100) + 180 = 600 kg <= 1,000 kg`. Mount the heavy UPS shelves and blade chassis at the **bottom** for low center of gravity, mount **Zero-U vertical PDUs** on rear posts, seal the remaining `2U` with **blanking panels**, separate power/copper cables on opposite rear rails, and use ESD grounding straps.' },
        { step: '2. Power Redundancy & Thermal Math', guidance: 'At `60%` normal load per 5,000 W PDU (`3,000 W` each = `6,000 W` total), losing Feed A dumps all `6,000 W` onto Feed B (**`120%`**), tripping the breaker immediately—keep normal dual-feed load **<= 50%** (`<= 2,500 W` per feed). For the UPS: `5,000 VA × 0.90 PF = 4,500 W` real capacity (use Online Double-Conversion for 0 ms transfer). For a `10,000 W` rack: `10,000 × 3.412 = 34,120 BTU/hr`, and `34,120 / 12,000 = 2.843 cooling tons` inside front-to-front cold aisles.' },
        { step: '3. Compute, RAID & Redfish OOB', guidance: 'Symmetric ECC capacity = `2 sockets × 8 channels × 2 DPC × 64 GB = 2,048 GB` (`1,024 GB` local per NUMA node). For twelve `6 TB` disks in **RAID 6** with `2` hot spares: subtract hot spares first (`10` active), subtract `2` parity -> `(10 - 2) × 6 = 48 TB` usable (survives 2 losses). For eight `4 TB` NVMe in **RAID 10**: `(8 / 2) × 4 = 16 TB` usable (fast 2x write penalty for OLTP, min 1 disk tolerance). Manage all hosts via **DMTF Redfish HTTPS** on a dedicated firewalled out-of-band management VLAN.' },
      ],
      sampleOutline: [
        'Physical Rack Engineering: Validate 40U consumed (`2U` remaining) and `600 kg` total mass (within `1,000 kg`), position heavy UPS and blade gear at the bottom, install Zero-U rear PDUs and blanking panels across the open 2U, and separate AC power from copper Ethernet bundles.',
        'Electrical Failover & HVAC Sizing: Mitigate the `120%` dual-PDU failover trip by capping normal per-feed load at `<= 50%`, size the 5,000 VA (0.90 PF) Online Double-Conversion UPS at `4,500 W` real power, and provision `34,120 BTU/hr` (`2.843 tons`) of cold-aisle cooling per 10 kW rack.',
        'Balanced Compute, RAID & Out-of-Band Control: Populate `2,048 GB` balanced NUMA ECC RAM, allocate `48 TB` usable RAID 6 (with 2 hot spares) for archives and `16 TB` usable RAID 10 for OLTP databases, and isolate dedicated BMC Redfish HTTPS interfaces onto a jump-host-only management VLAN.',
      ],
      commonPitfalls: [
        'Forgetting to subtract the 2 dedicated hot spares before applying the RAID 6 `(N - 2)` formula (erroneously reporting 60 TB instead of 48 TB).',
        'Assuming 60% load per A/B PDU leaves 40% headroom during failover, ignoring that losing Feed A doubles load onto Feed B to 120%.',
      ],
      successCriteria: [
        'Exact `2U` remaining, `600 kg` mass, bottom-heavy placement, and blanking panels are specified.',
        'Dual-PDU `120%` breaker trip, `4,500 W` UPS output, and `34,120 BTU/hr` / `2.843 tons` math are exact.',
        '`2,048 GB` ECC RAM, `48 TB` RAID 6, `16 TB` RAID 10, and isolated Redfish OOB VLAN controls are complete.',
      ],
    },
    {
      id: 'srv-ws-02-provisioning-roles-virt-ha',
      title: 'Workshop 2: Zero-Touch Provisioning, Core Roles, Hypervisor HA Quorum, LACP & Staged Automation',
      chapterId: 'srv-ch-02',
      unitId: SRV_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are architecting a 60-server virtualization and infrastructure refresh: (1) bare-metal hosts with 12 TB boot arrays must deploy across routed VLANs without USB sticks, and cloned Linux VMs currently steal each other IPv4 DHCP leases—specify partition type, network boot routing, unattended tools, and template fixes; (2) an Active Directory branch office lacks locked racks, users on a Windows file share (`SMB: Everyone Read`, `NTFS: Finance Modify`) cannot save files, and Kerberos logins broke after clock drift—diagnose all three; (3) four 16-vCPU VMs on a 16-core host show sluggish CPU Ready times, a 3-month VM snapshot bloated a datastore, and two HA web VMs keep landing on the same host; and (4) calculate quorum votes for a 5-node cluster vs. a 2-node cluster, specify 4x10GbE LACP aggregate vs. single-flow speeds, and design zero-downtime Ansible patching.',
      stimulus: 'UEFI/GPT+ESP + UEFI HTTP/PXE IP Helper + Kickstart/Sysprep + truncate /etc/machine-id | RODC + SMB∩NTFS=Read + PDC NTP <=5m | Right-size vCPU + Delete Snapshot + Anti-Affinity | 5-node=3 votes (tol 2), 2-node+Witness+STONITH + LACP 40G/10G + VRRP Drain + Staged Ansible.',
      taskParts: [
        'Specify UEFI/GPT partitioning, cross-VLAN PXE/UEFI HTTP Boot with IP Helper, Kickstart/Preseed/`unattend.xml`, and Windows/Linux template generalization fixes.',
        'Resolve branch AD physical risk (`RODC`), Windows `SMB ∩ NTFS` permission blocking, and Kerberos 5-minute NTP synchronization hierarchy.',
        'Fix hypervisor CPU Ready over-allocation, snapshot delta bloat, Anti-Affinity placement, 5-node/2-node quorum + STONITH fencing, `40G/10G` LACP math, and staged idempotent Ansible patching.',
      ],
      planningFrame: [
        { step: '1. Provisioning & Template Hygiene', guidance: 'Initialize 12 TB arrays as **UEFI + GPT** with a FAT32 **ESP** (MBR caps at 2 TB). Configure router **IP Helper (DHCP Relay)** pointing to DHCP + WDS/PXE (preferring **UEFI HTTP Boot / iPXE** for speed), automate with **Kickstart/Preseed/`unattend.xml`**, and separate `/var/log` and `/tmp` onto LVM. Fix cloned Linux DHCP collisions by truncating **`/etc/machine-id`** and wiping `/etc/ssh/ssh_host_*` (and run **`sysprep /generalize`** on Windows templates).' },
        { step: '2. Core Infrastructure Roles', guidance: 'Deploy a **Read-Only Domain Controller (RODC)** with a strict Password Replication Policy in the unguarded branch. Explain that Windows network access enforces the **most restrictive intersection of SMB Share and NTFS** (`Everyone: Read` caps `Finance: Modify` -> raise Share to `Authenticated Users: Change` and control via NTFS). Sync the forest **PDC Emulator** to an authoritative Stratum 1/2 NTP source so host clocks stay well within Kerberos **5-minute** max skew, and enforce `root_squash` on Linux NFSv4 exports.' },
        { step: '3. Hypervisor Tuning, Quorum & Automation', guidance: 'Right-size oversized 16-vCPU VMs to 2–4 vCPUs to clear **CPU Ready** co-scheduling wait, commit and delete the 3-month **VM snapshot** (never use snapshots as backups!), enable **VM-to-VM Anti-Affinity** to split the HA web pair across physical hosts, and enable **EVC** for mixed-CPU live migration. A **5-node** cluster needs `floor(5/2)+1 = 3` votes (survives `2`); a **2-node** cluster needs a **3rd voting Witness + STONITH fencing + dedicated heartbeat VLAN**. Four `10 Gbps` NICs in **802.3ad LACP across MLAG** deliver **`40 Gbps` aggregate** and **`10 Gbps` per single TCP flow**. Pair **VRRP Keepalived** + L7 `/healthz` draining with **idempotent Ansible** (Git-versioned) in dev -> staging -> canary -> prod waves.' },
      ],
      sampleOutline: [
        'Automated Provisioning & Template Hygiene: Mandate UEFI/GPT + ESP for 12 TB volumes, cross-VLAN IP Helper + UEFI HTTP/PXE with Kickstart/Preseed/`unattend.xml`, `sysprep /generalize` for Windows, and clearing `/etc/machine-id` + SSH host keys on Linux templates to stop DHCP collisions.',
        'Directory, Storage & Time Controls: Protect unguarded branches via RODCs, align SMB Share permissions (`Change`) with NTFS ACLs (`Modify`), and anchor forest PDC Emulator NTP synchronization well inside the 5-minute Kerberos skew threshold.',
        'Virtualization, Quorum & Lifecycle Automation: Eliminate CPU Ready stalls by right-sizing vCPUs, delete stale delta snapshots, separate HA web VMs via Anti-Affinity, enforce 5-node quorum (`3` votes) or 2-node + Witness + STONITH, bond 4×10GbE LACP across MLAG (`40 Gbps` agg / `10 Gbps` per flow), and execute Git-tracked idempotent Ansible staged patching behind VRRP connection draining.',
      ],
      commonPitfalls: [
        'Forgetting `/etc/machine-id` as the cause of duplicate Linux clone DHCP leases or claiming NTFS Modify overrides a Read-only SMB Share.',
        'Claiming 4×10GbE LACP delivers 40 Gbps to a single TCP stream, or deploying a 2-node shared-disk cluster without a Witness and STONITH fencing.',
      ],
      successCriteria: [
        'UEFI/GPT, IP Helper, Kickstart/Preseed, `sysprep`, and `/etc/machine-id` truncation are exact.',
        'RODC, `SMB ∩ NTFS` intersection, and PDC Emulator 5-minute Kerberos NTP controls are verified.',
        'CPU Ready right-sizing, snapshot cleanup, Anti-Affinity, 5-node (`3` votes) / 2-node Witness+STONITH, `40G/10G` LACP, and staged Ansible patching are complete.',
      ],
    },
    {
      id: 'srv-ws-03-security-hardening-nist-dr',
      title: 'Workshop 3: Physical & OS Hardening, PAM/Crypto, NIST SP 800-88 Disposal & 3-2-1-1-0 DR Budgeting',
      chapterId: 'srv-ch-03',
      unitId: SRV_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'As lead security systems engineer for a regulated datacenter, address four audit gaps: (1) colocation cage walls stop at the drop ceiling, technicians use two RFID cards as "2FA", and exit doors are fail-secure—correct all physical defects plus specify fire suppression and chassis tamper alerts; (2) harden RHEL 9 and Windows Server fleets covering UEFI Secure Boot/TPM 2.0, host firewalls, SELinux vs. AppArmor, `/tmp` mount flags, PAM/LAPS/gMSA, TLS 1.3 SAN/mTLS, and headless LUKS encryption; (3) legal issues a litigation notice right before retiring 15 working encrypted NVMe SSDs and 5 electrically dead SSDs—specify Legal Hold, NIST SP 800-88 methods (explaining why degaussing fails), KYHD/CoD, and BMC NVRAM cleanup; and (4) calculate Friday-morning restore sets and weekly storage (`1,000 GB` Full + `100 GB/day` × `6` days) for Incremental vs. Differential backups, enforce CISA 3-2-1-1-0 off-domain, and compute max RTO for `MTD = 240 min` and `WRT = 60 min`.',
      stimulus: 'Slab-to-slab + Badge/Bio + Fail-Safe egress + Clean-Agent + Intrusion Sw | Secure Boot/TPM + Host FW + SELinux/AppArmor + noexec,nosuid,nodev + PAM/LAPS/gMSA + TLS1.3/mTLS + NBDE | Legal Hold + Purge Crypto Erase (working SSD) + Destroy Shred (dead SSD) + No Degauss + Wipe NVRAM | Incr 5 sets/1600GB vs Diff 2 sets/3100GB + 3-2-1-1-0 + Max RTO=180m.',
      taskParts: [
        'Correct physical security defects (slab-to-slab cages, true badge+biometric MFA, fail-safe human egress, clean-agent fire suppression, chassis intrusion switches).',
        'Design end-to-end OS/firmware hardening, east-west host firewalls, MAC confinement, PAM/LAPS/gMSA identity hygiene, TLS 1.3/mTLS, and headless NBDE disk encryption.',
        'Apply Legal Hold, NIST SP 800-88 sanitization for working vs. dead SSDs + BMC NVRAM, compute exact Incremental/Differential restore sets and storage, and verify `RTO <= 180 min` under CISA 3-2-1-1-0.',
      ],
      planningFrame: [
        { step: '1. Physical & OS/Crypto Hardening', guidance: 'Extend cage mesh **slab-to-slab**, deploy a **mantrap** with true two-factor **badge + biometric** MFA (strict threshold lowers FAR, raises FRR), switch human fire exits to **fail-safe** (keep vaults fail-secure), install **clean-agent** fire suppression (FM-200/Novec) and **chassis intrusion switches**. Enable **UEFI Secure Boot + TPM 2.0**, keep **host firewalls** on for east-west blocking, enforce **SELinux** (RHEL) / **AppArmor** (Ubuntu), mount `/tmp` **`noexec,nosuid,nodev`**, test `sshd -t`, deploy **FIM** and **WDAC/AppLocker**. Replace shared credentials via **PAM JIT**, **Windows LAPS**, **gMSA**, **SSH Ed25519 keys**, **LDAPS 636**, **TLS 1.2/1.3 + SAN + mTLS**, and **LUKS + NBDE (Clevis/Tang)** / **BitLocker Network Unlock**.' },
        { step: '2. Legal Hold & NIST SP 800-88 Disposal', guidance: 'Immediately place a **Legal Hold** freezing all scheduled deletions on records/backups tied to litigation. Never run SSDs through a magnetic degausser (ineffective on NAND flash!). On the 15 working encrypted NVMe SSDs for internal reuse, run **NIST Purge via Cryptographic Erase** (`nvme format --ses=2`) plus independent verification; on the 5 dead SSDs, run **NIST Destroy physical shredding** (`<= 2 mm`). Use **KYHD/DMR**, obtain a serial-numbered **Certificate of Destruction**, and factory-wipe **BMC/switch NVRAM** to clear TLS/LDAP secrets.' },
        { step: '3. Backup Math & Continuity Budgeting', guidance: 'After a Sunday Full + Mon–Thu nightly backups, Friday-morning restore takes **`5` sets** for **Incremental** (`Full + Mon-Thu`) vs. **`2` sets** for **Differential** (`Full + Thu`). Over `6` days (`1,000 GB` Full + `100 GB/day`), **Incremental** consumes `1,000 + 600 = 1,600 GB`, while **Differential** consumes `1,000 + 2,100 = 3,100 GB`. Enforce **CISA 3-2-1-1-0** with off-domain WORM/air-gapped repositories + MFA + VSS quiescing + isolated restore tests. Under **`RTO + WRT <= MTD`**, `240 - 60 = 180 minutes` max RTO—matched to a **Warm or Hot DR site** verified via Parallel tests.' },
      ],
      sampleOutline: [
        'Layered Physical & Host Hardening: Upgrade cages slab-to-slab with mantraps, badge+biometric MFA, fail-safe exits, clean-agent suppression, and chassis intrusion switches; enforce UEFI Secure Boot, TPM 2.0, CIS baselines, host firewalls, SELinux/AppArmor, `/tmp noexec,nosuid,nodev`, PAM/LAPS/gMSA, TLS 1.3 SAN/mTLS, and NBDE-backed BitLocker/LUKS.',
        'Governance & NIST SP 800-88 Sanitization: Enforce immediate Legal Hold over routine purges, execute verified Cryptographic Erase (Purge) on working NVMe SEDs and physical shredding (Destroy) on dead SSDs (never degaussing SSDs), archive serial-numbered CoDs under KYHD/DMR, and factory-reset BMC/switch NVRAM.',
        'Backup Chain Math & DR Readiness: Account for Friday restore chains (`5` Incremental sets / `1,600 GB` weekly vs. `2` Differential sets / `3,100 GB` weekly), operate off-domain immutable CISA 3-2-1-1-0 backups with VSS and sandbox restore drills, and meet `RTO <= 180 min` (`240 - 60`) via a tested Warm/Hot DR site.',
      ],
      commonPitfalls: [
        'Recommending magnetic degaussing for SSDs, or confusing fail-safe (human egress unlock) with fail-secure (vault stays locked).',
        'Reporting 3,100 GB for Incremental or forgetting to subtract WRT (60 min) from MTD (240 min) when computing max RTO (180 min).',
      ],
      successCriteria: [
        'All physical defects, OS/MAC hardening, PAM/LAPS/gMSA, TLS 1.3/mTLS, and NBDE controls are accurately specified.',
        'Legal Hold, working-SSD Cryptographic Erase Purge, dead-SSD Destroy shredding, and BMC NVRAM wipe are exact.',
        'Incremental (`5` sets / `1,600 GB`), Differential (`2` sets / `3,100 GB`), CISA 3-2-1-1-0, and `180 min` max RTO are verified.',
      ],
    },
    {
      id: 'srv-ws-04-hardware-storage-net-os-triage',
      title: 'Workshop 4: Six-Step Diagnostics — ECC/BBU Hardware, Phantom Disk-Full, Network tcpdump/MTU & OS Bottlenecks',
      chapterId: 'srv-ch-04',
      unitId: SRV_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a high-severity incident shift, resolve four distinct server failures using the six-step CompTIA troubleshooting cycle: (1) a database host logs 450 Correctable ECC errors on `DIMM_A3` while its healthy 8-drive RAID 10 volume suddenly loses 70% random write speed after a BMC cache battery alert, and a second server runs `df -h` at 42% yet throws `No space left on device` (`df -i = 100%`) while a third stays at 100% after `rm` of a 180 GB log; (2) a Fibre Channel host shows green links and valid zoning but zero LUNs, and a 10GbE iSCSI server passes tiny pings while failing large transfers after enabling MTU 9000; (3) an API on port `8443` works locally via `127.0.0.1` while `tcpdump -nn -i eth0 port 8443` shows incoming client `SYN` packets with zero `SYN-ACK`, and a 51-host management VLAN needs the tightest CIDR prefix; and (4) a patched Linux host hits a kernel panic on boot, a VM shows `%st = 38%` in `top`, and 250 `Z` zombies plus 12 `D`-state NFS tasks ignore `kill -9`.',
      stimulus: 'SBE->scheduled swap + BBU->Write-Through + df -i=inodes + lsof +L1=open FD | LUN Masking + ping -M do -s 8972 MTU 1500 hop | Local firewall DROP + /26=62 usable | GRUB2 prior kernel + kdump + %st=hypervisor steal + Z=PPID vs D=NFS.',
      taskParts: [
        'Triage ECC SBE predictive failures, RAID Write-Through cache battery slowdowns, inode exhaustion (`df -i`), and open deleted file descriptors (`lsof +L1`).',
        'Isolate missing SAN LUN Masking, end-to-end MTU 9000 drops (`ping -M do -s 8972`), local host firewall drops via `tcpdump`, and tightest RFC 4632 CIDR sizing (`/26 = 62`).',
        'Recover the Linux kernel panic via GRUB2 prior kernel + `kdump`, diagnose VM `%st` CPU steal, and resolve `Z` (Zombie) versus `D` (Uninterruptible Sleep) tasks cleanly.',
      ],
      planningFrame: [
        { step: '1. Hardware & Storage Diagnostics', guidance: 'Follow Steps 1–6 (verify backups, isolate one variable, CAB/rollback, verify end-to-end, document RCA). Schedule a planned maintenance swap for `DIMM_A3` before SBE bursts escalate to an Uncorrectable MBE Machine Check Exception. Replace the failed **RAID cache battery/supercapacitor** so the controller returns from safe **Write-Through** back to fast **Write-Back** caching. On Linux storage: `42% df -h` + `100% df -i` = **inode exhaustion** (purge millions of tiny files); `100% df -h` after `rm` = **open deleted file descriptor** (find via `lsof +L1` and gracefully reload `httpd`).' },
        { step: '2. SAN & Network CLI Isolation', guidance: 'Green FC links + valid switch Zoning + zero LUNs isolates missing array **LUN Masking** (WWPN host-group mapping). Test Jumbo Frames end-to-end via **`ping -M do -s 8972 <target>`** (`8972 + 28 = 9000`) to pinpoint the switch or SAN port still stuck at MTU 1500. Capturing incoming `SYN` on `eth0` via `tcpdump` with zero `SYN-ACK` (while local `127.0.0.1:8443` works) proves the **local host firewall** is silently dropping TCP/8443 (`firewalld`/`nftables`). Size the 51-host management VLAN as **`/26`** (`2^6 - 2 = 62` usable; `/27` yields only 30).' },
        { step: '3. OS Recovery & Process States', guidance: 'Select the **previous known-good kernel in GRUB2** via out-of-band BMC KVM to restore production immediately, then rebuild `initramfs` (`dracut`) and enable **`kdump`** (`crashkernel=`) for future `vmcore` dumps. High **`%st` (`38%`)** proves the physical hypervisor host is heavily CPU-overcommitted (evacuate/rebalance VMs). Explain why `kill -9` fails on both `Z` and `D`: **`Z` (Zombie)** tasks are already dead—signal/restart their buggy **`PPID`** to reap them; **`D` (Uninterruptible Sleep)** tasks are blocked inside kernel NFS syscalls—restore the NFS storage server.' },
      ],
      sampleOutline: [
        'Hardware & Storage Remediation: Plan proactive replacement of `DIMM_A3` on SBE spike, swap the failed RAID BBU to restore Write-Back caching, clear millions of tiny files fixing `100% df -i` inode exhaustion, and reload the daemon holding the deleted 180 GB log identified via `lsof +L1`.',
        'SAN & Network Isolation: Configure missing Fibre Channel array LUN Masking, find the MTU 1500 bottleneck via `ping -M do -s 8972`, open TCP/8443 on the local host firewall proven by `tcpdump` ingress `SYN` capture, and assign a `/26` subnet (`62` usable hosts) to the 51-host management VLAN.',
        'OS Boot & Bottleneck Resolution: Boot the prior working kernel via BMC KVM + GRUB2 and enable `kdump`, rebalance VMs off the oversubscribed hypervisor causing `38% %st` CPU steal, restart the parent `PPID` to reap `250` `Z` zombies, and restore NFS connectivity to release the `12` `D`-state workers.',
      ],
      commonPitfalls: [
        'Blaming upstream perimeter routers when `tcpdump` on `eth0` already sees incoming client `SYN` packets cleanly, or forgetting the 28-byte IP/ICMP header in `ping -s 8972`.',
        'Attempting `kill -9` on `Z` or `D` PIDs, or formatting the root OS disk instead of selecting the previous GRUB2 kernel.',
      ],
      successCriteria: [
        'ECC SBE swap, RAID Write-Through BBU fix, `df -i` inode exhaustion, and `lsof +L1` open-descriptor reload are exact.',
        'SAN LUN Masking, `ping -M do -s 8972`, `tcpdump` local firewall fingerprint, and `/26` (`62` hosts) CIDR sizing are verified.',
        'GRUB2 prior kernel + `kdump`, `%st` hypervisor steal, and `Z` (`PPID`) vs. `D` (NFS I/O) remedies are complete.',
      ],
    },
  ];

  const flashcards = [
    { id: 'srv-fc-01', unitId: SRV_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State EIA-310 1U height, 42U placement rules, Zero-U PDUs, and blanking panels.', back: 'One rack unit (1U) equals 1.75 inches (44.45 mm), giving a 42U cabinet 73.5 inches. Always mount heavy UPS and 4U storage at the bottom for low center of gravity, verify total kg <= static limit, use Zero-U vertical rear PDUs (0U used), and install blanking panels across every empty U-slot to stop hot-air recirculation.' },
    { id: 'srv-fc-02', unitId: SRV_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite dual-PDU 50% failover, UPS VA/Watt, 80% circuit derating, and BTU/Cooling Ton formulas.', back: 'Keep normal load on dual A/B PDUs <= 50% per feed so losing Feed A never overloads Feed B past 100%. Continuous circuit rating = V x A x 0.80; UPS real power = VA x PF (Online Double-Conversion = 0 ms transfer); Heat = Watts x 3.412 BTU/hr; Cooling Tons = BTU/hr / 12,000; PUE = Total Facility Power / IT Power.' },
    { id: 'srv-fc-03', unitId: SRV_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast ECC RDIMMs vs. LRDIMMs, NUMA symmetry, Memory Mirroring, and SR-IOV.', back: 'ECC fixes single-bit memory errors transparently. Populate DIMMs symmetrically across multi-socket NUMA channels (Sockets x Channels x DPC x GB). RDIMMs buffer control signals; LRDIMMs buffer both control and data lines for peak rank density. Memory Mirroring halves RAM for full DIMM failover; SR-IOV + IOMMU maps PCIe NIC Virtual Functions directly to guest VMs.' },
    { id: 'srv-fc-04', unitId: SRV_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate SAS/SATA/NVMe, SAN (FC/iSCSI) vs. NAS (SMB/NFS), and MPIO multipathing.', back: 'Full-duplex dual-port SAS accepts SATA drives (never the reverse); NVMe runs over PCIe with 64K queues. Block-level SANs use Fibre Channel (WWN, switch Zoning, array LUN Masking) or iSCSI over Ethernet (IQN, Mutual CHAP, MTU 9000); NAS serves file shares via SMB/NFS. Dual SAN paths always require MPIO/DM-Multipath.' },
    { id: 'srv-fc-05', unitId: SRV_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give RAID 0, 1, 5, 6, and 10 usable formulas, fault tolerances, and DMTF Redfish OOB best practices.', back: 'Subtract hot spares first (active N) and size to smallest disk: RAID 0 = N*S (0 tol), RAID 1/10 = (N/2)*S (1 min tol, fast OLTP writes), RAID 5 = (N-1)*S (1 tol, avoid on 16TB+ HDDs), RAID 6 = (N-2)*S (2 tol). Manage servers when OS is dead via BMC/iDRAC/iLO using TLS-encrypted DMTF Redfish HTTPS on an isolated management VLAN.' },
    { id: 'srv-fc-06', unitId: SRV_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize PXE/UEFI HTTP Boot, UEFI/GPT (>2 TB), Kickstart/Preseed, Sysprep, and /etc/machine-id.', back: 'Use UEFI + GPT + FAT32 ESP for volumes >2 TB (MBR caps at 2 TB / 4 primary partitions). Route PXE/UEFI HTTP Boot across VLANs via router IP Helper; automate via Kickstart (RHEL), Preseed (Debian/Ubuntu), or unattend.xml (WDS). Generalize Windows templates with sysprep /generalize and Linux templates by wiping SSH host keys and truncating /etc/machine-id.' },
    { id: 'srv-fc-07', unitId: SRV_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Review NTP/Kerberos 5-min skew, DNS SRV/DNSSEC, DHCP Reservations/Failover, SMB∩NTFS, and NFS root_squash.', back: 'Kerberos rejects tickets beyond 5 min clock skew (sync AD PDC Emulator to external Stratum 1/2 NTP). DNS SRV locates AD services; DNSSEC verifies cryptographic integrity (not encryption). DHCP Reservations bind MAC->IP; Windows network access enforces strictest(SMB Share, NTFS); Linux NFS needs root_squash; use SNMPv3 authPriv and branch RODCs.' },
    { id: 'srv-fc-08', unitId: SRV_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Type 1 hypervisors, Memory Ballooning, CPU Ready, VM Snapshots, Anti-Affinity, EVC, and Containers.', back: 'Type 1 bare-metal hypervisors use paravirtualized drivers and Memory Ballooning to reclaim idle guest RAM. Oversized vCPUs cause CPU Ready stalls; VM snapshots are short-lived delta chains (NOT backups); Anti-Affinity separates HA pairs; EVC enables mixed-CPU live migration. Containers share the host kernel and need persistent named volumes for stateful databases.' },
    { id: 'srv-fc-09', unitId: SRV_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State cluster quorum math, 2-node Witness + STONITH, LACP 802.3ad single-flow cap, and VRRP load balancing.', back: 'Majority quorum = floor(N/2)+1, so always use odd voting counts (3->2 tol 1; 5->3 tol 2; 7->4 tol 3); 2-node clusters require a 3rd Witness + STONITH fencing + dedicated heartbeat VLAN to prevent split-brain. LACP across MLAG delivers N*Link aggregate but caps any single TCP flow at 1*Link. VRRP floats VIPs across load balancers using L7 /healthz probes and graceful drain.' },
    { id: 'srv-fc-10', unitId: SRV_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain idempotency, Ansible vs. Puppet, Bash set -euo pipefail, PowerShell Invoke-Command, and staged patching.', back: 'Idempotent automation yields identical desired state across repeated runs. Ansible pushes agentlessly over SSH/WinRM while Puppet/Chef pull via host agents. Use Bash set -euo pipefail and 5-field cron (30 2 * * * = 02:30 daily), PowerShell Invoke-Command over WinRM, Git version control, dev->staging->wave patching (Satellite/WSUS), Windows Datacenter for dense VMs, and CMDB/SOP runbooks.' },
    { id: 'srv-fc-11', unitId: SRV_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast mantraps, physical MFA, FAR vs. FRR, slab-to-slab cages, clean-agent fire gas, and fail-safe vs. fail-secure.', back: 'Mantraps stop tailgating; physical MFA combines distinct factors (RFID badge + biometric; stricter thresholds lower FAR and raise FRR). Extend colocation cages slab-to-slab, lock racks, enable standby-powered chassis intrusion switches, use clean-agent gas (FM-200/Novec) + guarded EPO, and remember fail-SAFE unlocks on power loss for human egress while fail-SECURE stays locked.' },
    { id: 'srv-fc-12', unitId: SRV_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize UEFI Secure Boot, TPM 2.0, host firewalls, SELinux vs. AppArmor, /tmp flags, FIM, and Allowlisting.', back: 'UEFI Secure Boot validates signed bootloaders/kernels; TPM 2.0 seals keys and PCR boot hashes. Keep host firewalls enabled to stop east-west lateral movement; enforce SELinux (RHEL; check AVC logs in Permissive) or AppArmor (Ubuntu); mount /tmp noexec,nosuid,nodev; validate sshd -t before closing SSH; deploy FIM (AIDE) and Windows WDAC/AppLocker.' },
    { id: 'srv-fc-13', unitId: SRV_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate RBAC, PAM JIT, Windows LAPS, gMSA, TLS 1.3 SAN/mTLS, and BitLocker/LUKS with NBDE.', back: 'RBAC + SoD enforces least privilege; PAM brokers JIT MFA elevation; LAPS randomizes unique per-host local Admin passwords; gMSA auto-rotates Windows service passwords. Enforce LDAPS 636, SSH keys, TLS 1.2/1.3 with SAN extensions and mTLS for bidirectional X.509 identity. Protect data at rest via BitLocker/LUKS with NBDE (Clevis+Tang) / Network Unlock for headless reboots.' },
    { id: 'srv-fc-14', unitId: SRV_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite NIST SP 800-88 Clear/Purge/Destroy rules for HDDs vs. SSDs, Legal Hold, KYHD, and BMC NVRAM.', back: 'Legal Hold immediately overrides routine data purges. NIST SP 800-88 defines Clear (overwrite), Purge (Cryptographic Erase / NVMe Sanitize on working SSDs; magnetic degauss on HDDs/tape ONLY—never SSDs, and degaussing permanently kills HDDs), and Destroy (physical shredding required for dead SSDs). Use KYHD/DMR, serial-numbered CoDs, WORM locks, and factory-wipe BMC/switch NVRAM.' },
    { id: 'srv-fc-15', unitId: SRV_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Incremental vs. Differential backup math, CISA 3-2-1-1-0, VSS, Cold/Warm/Hot sites, and RTO + WRT <= MTD.', back: 'Incremental uses smallest storage (F + d*Delta) but needs 1+d sequential sets to restore; Differential grows cumulatively (F + Delta*d(d+1)/2) but restores in exactly 2 sets; Synthetic Full merges on the backup server. CISA 3-2-1-1-0 mandates off-domain immutable/air-gapped copies + 0 verified restore errors. Quiesce Windows DBs with VSS; budget RTO + WRT <= MTD across Cold/Warm/Hot sites.' },
    { id: 'srv-fc-16', unitId: SRV_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the six CompTIA troubleshooting steps, single-variable discipline, divide-and-conquer, and CAB/eCAB rules.', back: '1-Identify (scope, recent changes, backup); 2-Establish theory (divide-and-conquer); 3-Test theory (1 variable at a time; return to Step 2 or escalate if false); 4-Plan & implement (CAB + Rollback Plan, or eCAB + retrospective docs for urgent P1s); 5-Verify full end-to-end functionality + preventative measures; 6-Document CMDB/runbooks and blameless RCA.' },
    { id: 'srv-fc-17', unitId: SRV_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Diagnose POST/BMC SEL faults, Correctable SBE vs. Uncorrectable MBE ECC errors, thermal throttling, and CMOS/VRM/PSU faults.', back: 'Inspect BMC SEL + POST codes first. Rising Correctable ECC SBE bursts predict imminent failure (schedule DIMM swap); Uncorrectable MBE triggers instant MCE panic/BSOD. Cool intake + 96°C CPU = heatsink/paste/shroud/fan bay; PSU Input Lost = check cord/PDU first; clock/BIOS reset on AC unplug = CR2032 CMOS; bulging VRM = swap board; Dual-BIOS recovers interrupted flashes.' },
    { id: 'srv-fc-18', unitId: SRV_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Troubleshoot SMART failures, RAID Write-Through BBU slowdowns, LUN Masking, inode exhaustion, and lsof +L1.', back: 'Swap SMART predictive-fail drives before RAID redundancy vanishes; dead RAID cache battery shifts controller from Write-Back to Write-Through (-70% writes); never initialize an accidentally pulled array! FC green + 0 LUNs = LUN Masking; duplicate LUN = MPIO; 42% df -h + 100% df -i = inodes; rm did not free space = lsof +L1 reload daemon; run fsck strictly unmounted; grow LUN -> xfs_growfs.' },
    { id: 'srv-fc-19', unitId: SRV_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Use ip, ethtool, ss, ping -M do, arping, traceroute, and tcpdump to isolate server network faults.', back: 'No off-VLAN ping -> check ip route default via; Half-Duplex + collisions -> Auto both ends; MTU 9000 test -> ping -M do -s 8972; remote refused + local works -> ss -tulnp bound to 127.0.0.1; tcpdump SYN seen + no SYN-ACK -> local host firewall DROP; arping -D -> duplicate IP; dual-NIC asymmetric replies -> ip rule; TIME_WAIT exhaustion -> keep-alive + ip_local_port_range; /26 = 62 hosts.' },
    { id: 'srv-fc-20', unitId: SRV_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Resolve Linux Kernel Panics, Windows BCD/BSOD, OOM Killer, %st steal, EMFILE, and Z vs. D process states.', back: 'Boot prior GRUB2 kernel via BMC KVM on Linux panic (enable kdump for vmcore); repair fstab in emergency.target (mount -o remount,rw /); fix Win UEFI BCD via bcdboot C:\\Windows /s S: /f UEFI and BSOD via MEMORY.DMP. vmstat si/so = swap thrash; dmesg OOM Killer = RAM exhaustion; EMFILE = ulimit -n / LimitNOFILE; high %st = VM host CPU steal; Z zombie = restart PPID; D state = restore stuck NFS/storage.' },
  ];

  const memoryAids = [
    {
      id: 'srv-aid-01',
      unitId: SRV_UNITS[0].id,
      title: 'D1 Memory Anchor: "1U=1.75in · Dual PDU<=50% · W=VA*PF · BTU=W*3.412 · Ton=12k · Subtract Hot Spares First · Redfish VLAN"',
      content: 'Heavy gear at bottom + blanking panels. N+1=(N-1)W, N+N=(N/2)W. LRDIMM buffers data+cmd. SATA works in SAS (not reverse). SAN=Block LUN+MPIO, NAS=File SMB/NFS. RAID5=(N-1)S, RAID6=(N-2)S, RAID10=(N/2)S (min 1 tol).',
    },
    {
      id: 'srv-aid-02',
      unitId: SRV_UNITS[1].id,
      title: 'D2 Memory Anchor: "GPT>2TB · Sysprep+/etc/machine-id · NTP<=5m Kerberos · SMB∩NTFS · Quorum=floor(N/2)+1 · LACP 1-Flow Cap"',
      content: 'PXE/UEFI HTTP + IP Helper. RHEL=Kickstart, Ubuntu=Preseed. NFS=root_squash. Snapshots != Backups; Anti-Affinity separates HA VMs; EVC=mixed-CPU live migration. 2-node needs Witness+STONITH. Ansible=agentless SSH/WinRM.',
    },
    {
      id: 'srv-aid-03',
      unitId: SRV_UNITS[2].id,
      title: 'D3 Memory Anchor: "Fail-SAFE=Exit · Host FW=East-West · LAPS/gMSA/PAM · Never Degauss SSD · Incr=1+d / Diff=2 · RTO+WRT<=MTD"',
      content: 'Mantrap + Badge+Bio (strict=FAR down, FRR up) + Slab-to-slab + Clean-Agent. UEFI Secure Boot + TPM + SELinux/AppArmor + /tmp noexec,nosuid,nodev. Working SSD=Crypto Erase Purge; Dead SSD=Shred Destroy. Legal Hold beats purge. 3-2-1-1-0 off-AD WORM.',
    },
    {
      id: 'srv-aid-04',
      unitId: SRV_UNITS[3].id,
      title: 'D4 Memory Anchor: "1-Var Test · SBE=Swap/MBE=MCE · Dead BBU=Write-Through · df -i / lsof +L1 · tcpdump SYN=Host FW · Z(PPID) vs D(NFS)"',
      content: 'Check BMC SEL first. FC green+0 LUNs=LUN Masking. fsck unmounted ONLY. Half-duplex=Auto both ends. MTU 9000=ping -M do -s 8972. Panic=GRUB2 prior kernel+kdump. High %st=VM host CPU steal. EMFILE=ulimit -n.',
    },
  ];

  const topicDiagnosticRoutes = SRV_TOPICS.map((t) => {
    const unit = SRV_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `srv-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = SRV_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `srv-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted CompTIA Server+ items.`,
    };
  });

  const spacedReviewPlans = SRV_UNITS.map((u, idx) => ({
    id: `srv-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = SRV_UNITS.map((u, idx) => ({
    id: `srv-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `srv-diag-0${idx + 1}-${['hardware-install-storage', 'server-administration', 'security-disaster-recovery', 'troubleshooting-servers'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'srv-ladder-foundation',
      title: 'Ladder 1: Hardware Form Factors, Core Server Roles, Physical/OS Security & 6-Step Foundations (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'srv-ladder-applied',
      title: 'Ladder 2: Power/BTU/RAID Math, Virtualization/Quorum, NIST 800-88/Backup Chains & CLI Triage (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'srv-ladder-mastery',
      title: 'Ladder 3: Multi-Fault Datacenter Architecture, Enterprise Hardening & Complex Server Diagnostics (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    const perDomain = [13, 13, 12, 12]; // 50 items per timed CompTIA Server+ practice form (90 min pace)
    SRV_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = perDomain[uIdx];
      const start = fIdx * 20;
      formItems.push(...uItems.slice(start, start + take));
    });
    return {
      id: `srv-form-${fIdx + 1}`,
      title: `CompTIA Server+ (SK0-005) Timed Practice Form ${fIdx + 1} (50 Items · 90 Min)`,
      timeLimitMinutes: 90,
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

module.exports = { buildSrvStudyLayers };
